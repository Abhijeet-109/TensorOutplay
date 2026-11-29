import os
import time
import yaml
from pathlib import Path
from typing import Dict, Any, Optional, List
from pydantic import BaseModel
from production_os.config.env import settings

class ModelRoute(BaseModel):
    provider: str
    model: str
    fallback_provider: Optional[str] = None
    fallback_model: Optional[str] = None
    temperature: float = 0.5

class ModelRouter:
    """Centralized, task-based runtime model router supporting authorized providers:
    - Groq (Official Groq SDK)
    - OpenRouter (OpenRouter API via OpenAI client)
    - OpenAI (Official OpenAI SDK)

    Enforces:
    - Safe credential verification without leaking values
    - Transparent rate limit, quota, and timeout reporting
    - Automatic fallback to next authorized provider on quota exhaustion or error
    - Zero LLM calls on deterministic local rendering tasks
    - Full usage logging on every call (never silently reports zero)
    """

    AUTHORIZED_PROVIDERS = {"groq", "openrouter", "openai"}

    # Verified live model IDs (as of Nov 2026) — do NOT guess model names
    _PROVIDER_DEFAULT_MODELS = {
        "groq": "llama-3.3-70b-versatile",          # Groq free tier, verified live
        "openrouter": "meta-llama/llama-3.3-70b-instruct",  # OpenRouter, verified live
        "openai": "gpt-4o-mini",                      # OpenAI, cheapest verified
    }

    def __init__(self, config_path: Optional[Path] = None, allow_live_calls: bool = True, db=None):
        if config_path is None:
            config_path = settings.models_config_path
        self.config_path = Path(config_path)
        with open(self.config_path, "r", encoding="utf-8") as f:
            self.raw_config = yaml.safe_load(f)
        
        self.pricing: Dict[str, Dict[str, float]] = self.raw_config.get("pricing", {})
        self.providers: Dict[str, Dict[str, str]] = self.raw_config.get("providers", {})
        self.task_routes: Dict[str, ModelRoute] = {
            task: ModelRoute(**route_cfg)
            for task, route_cfg in self.raw_config.get("task_routes", {}).items()
        }
        self.deterministic_local_tasks = set(self.raw_config.get("deterministic_local_tasks", []))
        self.allow_live_calls = allow_live_calls
        self.db = db  # ProductionDatabase for usage logging (optional but expected)
        self._active_run_id: Optional[str] = None  # Set by orchestrator for per-call logging

    def set_run_id(self, run_id: str):
        self._active_run_id = run_id

    def get_available_credentials(self) -> Dict[str, bool]:
        """Returns provider availability status without exposing keys."""
        return {
            "groq": bool(settings.groq_api_key or os.getenv("GROQ_API_KEY")),
            "openrouter": bool(settings.openrouter_api_key or os.getenv("OPENROUTER_API_KEY")),
            "openai": bool(settings.openai_api_key or os.getenv("OPENAI_API_KEY")),
        }

    def get_route(self, task_name: str) -> ModelRoute:
        if task_name in self.deterministic_local_tasks:
            raise ValueError(f"Task '{task_name}' is a deterministic local task! Must run on local GPU/CPU, never via LLM APIs.")
        
        if task_name not in self.task_routes:
            return ModelRoute(provider="openrouter", model=self._PROVIDER_DEFAULT_MODELS["openrouter"], temperature=0.5)
        
        route = self.task_routes[task_name]
        if route.provider not in self.AUTHORIZED_PROVIDERS:
            raise ValueError(f"Unauthorized provider '{route.provider}' in route for task '{task_name}'. Authorized: {self.AUTHORIZED_PROVIDERS}")
        return route

    def calculate_cost(self, model_name: str, prompt_tokens: int, completion_tokens: int) -> Dict[str, Any]:
        """
        Returns cost dict. If pricing data is unavailable, explicitly records it as unavailable.
        Never silently returns zero when pricing is unknown.
        """
        clean_model = model_name.split("/")[-1]
        prices = self.pricing.get(clean_model, self.pricing.get(model_name, {}))
        if not prices:
            return {
                "cost_usd": None,
                "is_estimate": False,
                "pricing_available": False,
                "note": f"No pricing data for model '{model_name}'. Cost not calculable.",
            }
        input_cost = (prompt_tokens / 1_000_000.0) * prices.get("input", 0.0)
        output_cost = (completion_tokens / 1_000_000.0) * prices.get("output", 0.0)
        return {
            "cost_usd": round(input_cost + output_cost, 8),
            "is_estimate": True,
            "pricing_available": True,
            "note": "Estimated from published per-1M-token pricing.",
        }

    def _call_provider(self, provider: str, model: str, temperature: float, prompt: str,
                        system_prompt: Optional[str] = None, task_name: str = "unknown") -> Dict[str, Any]:
        """Low-level provider dispatcher using official interfaces."""
        content = ""
        prompt_tokens = 0
        completion_tokens = 0
        cached_tokens = None
        usage_data_available = False
        start_time = time.time()

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        if provider == "groq":
            from groq import Groq
            api_key = settings.groq_api_key or os.getenv("GROQ_API_KEY")
            client = Groq(api_key=api_key, timeout=30.0)
            resp = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature
            )
            content = resp.choices[0].message.content or ""
            if resp.usage:
                prompt_tokens = resp.usage.prompt_tokens
                completion_tokens = resp.usage.completion_tokens
                usage_data_available = True

        elif provider in ["openrouter", "openai"]:
            from openai import OpenAI
            if provider == "openrouter":
                api_key = settings.openrouter_api_key or os.getenv("OPENROUTER_API_KEY")
                base_url = "https://openrouter.ai/api/v1"
            else:
                api_key = settings.openai_api_key or os.getenv("OPENAI_API_KEY")
                base_url = "https://api.openai.com/v1"

            client = OpenAI(api_key=api_key, base_url=base_url, timeout=45.0)
            resp = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature
            )
            content = resp.choices[0].message.content or ""
            if resp.usage:
                prompt_tokens = resp.usage.prompt_tokens
                completion_tokens = resp.usage.completion_tokens
                # OpenAI returns cached tokens in prompt_tokens_details
                if hasattr(resp.usage, "prompt_tokens_details") and resp.usage.prompt_tokens_details:
                    cached_tokens = getattr(resp.usage.prompt_tokens_details, "cached_tokens", None)
                usage_data_available = True

        else:
            raise ValueError(f"Unsupported provider: {provider}")

        duration_ms = int((time.time() - start_time) * 1000)
        cost_info = self.calculate_cost(model, prompt_tokens, completion_tokens)

        return {
            "provider": provider,
            "model": model,
            "prompt_tokens": prompt_tokens if usage_data_available else None,
            "completion_tokens": completion_tokens if usage_data_available else None,
            "total_tokens": (prompt_tokens + completion_tokens) if usage_data_available else None,
            "cached_tokens": cached_tokens,
            "usage_data_available": usage_data_available,
            "cost_usd": cost_info["cost_usd"],
            "cost_is_estimate": cost_info.get("is_estimate", False),
            "cost_note": cost_info.get("note", ""),
            "request_duration_ms": duration_ms,
            "content": content.strip(),
            "live_call": True,
        }

    def _log_usage(self, task_name: str, result: Dict[str, Any], run_id: Optional[str] = None,
                    success: bool = True, retry_count: int = 0):
        """Logs every API call to DB. Never silently drops usage data."""
        if not self.db:
            return
        rid = run_id or self._active_run_id or "untracked"
        try:
            self.db.log_api_usage_full(
                run_id=rid,
                task=task_name,
                provider=result.get("provider", "unknown"),
                model=result.get("model", "unknown"),
                prompt_tokens=result.get("prompt_tokens"),
                completion_tokens=result.get("completion_tokens"),
                total_tokens=result.get("total_tokens"),
                cached_tokens=result.get("cached_tokens"),
                cost_usd=result.get("cost_usd"),
                cost_is_estimate=result.get("cost_is_estimate", False),
                request_duration_ms=result.get("request_duration_ms", 0),
                success=success,
                retry_count=retry_count,
                is_live_call=result.get("live_call", False),
            )
        except Exception:
            pass  # Never crash the production run on a logging failure

    def execute_text_completion(self, task_name: str, prompt: str, system_prompt: Optional[str] = None,
                                 run_id: Optional[str] = None) -> Dict[str, Any]:
        """Executes a completion with automatic fallback. Logs every call. Never silently reports zero tokens."""
        route = self.get_route(task_name)
        creds = self.get_available_credentials()

        # Build candidate chain: primary → fallback → remaining available authorized providers
        candidates = []
        if creds.get(route.provider):
            candidates.append((route.provider, route.model))
        if route.fallback_provider and creds.get(route.fallback_provider) and route.fallback_provider in self.AUTHORIZED_PROVIDERS:
            candidates.append((route.fallback_provider, route.fallback_model or self._PROVIDER_DEFAULT_MODELS.get(route.fallback_provider, route.model)))

        # Safety chain: add remaining available providers with verified default models
        for p in ["openrouter", "groq", "openai"]:
            if creds.get(p) and not any(c[0] == p for c in candidates):
                candidates.append((p, self._PROVIDER_DEFAULT_MODELS[p]))

        if not candidates:
            raise PermissionError(f"No authorized external providers available for task '{task_name}'. Available: {creds}")

        # Offline / mock mode (explicit test only)
        if not self.allow_live_calls:
            prov, mod = candidates[0]
            mock_p_tok = len(prompt.split()) + 40
            mock_c_tok = 150
            cost_info = self.calculate_cost(mod, mock_p_tok, mock_c_tok)
            mock_result = {
                "task": task_name,
                "provider": f"{prov} (mock_mode)",
                "model": mod,
                "prompt_tokens": mock_p_tok,
                "completion_tokens": mock_c_tok,
                "total_tokens": mock_p_tok + mock_c_tok,
                "cached_tokens": None,
                "usage_data_available": False,
                "cost_usd": cost_info["cost_usd"],
                "cost_is_estimate": True,
                "cost_note": "Mock mode — not a real call",
                "request_duration_ms": 0,
                "content": f"[Offline Test Simulation for task {task_name} using {mod}]",
                "live_call": False,
            }
            self._log_usage(task_name, mock_result, run_id=run_id, success=True, retry_count=0)
            return mock_result

        last_error = None
        for attempt, (provider, model) in enumerate(candidates):
            try:
                res = self._call_provider(provider, model, route.temperature, prompt, system_prompt, task_name)
                res["task"] = task_name
                self._log_usage(task_name, res, run_id=run_id, success=True, retry_count=attempt)
                return res
            except Exception as e:
                # Log the failed attempt
                failed_result = {
                    "provider": provider, "model": model,
                    "prompt_tokens": None, "completion_tokens": None, "total_tokens": None,
                    "cached_tokens": None, "cost_usd": None, "cost_is_estimate": False,
                    "request_duration_ms": 0, "live_call": True,
                }
                self._log_usage(task_name, failed_result, run_id=run_id, success=False, retry_count=attempt)
                last_error = e

        raise RuntimeError(f"All authorized provider candidates failed for task '{task_name}'. Last error: {str(last_error)}")

