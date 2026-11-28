import os
import yaml
import re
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
    - Groq (Groq OpenAI-compatible endpoint)
    - OpenRouter (OpenRouter endpoint)
    - OpenAI (OpenAI official endpoint)

    Enforces:
    - Safe credential verification without leaking values
    - Transparent rate limit, quota, and timeout reporting
    - Zero unapproved paid calls (mock_mode enabled by default until user approval)
    - Fallback only to authorized, configured providers
    """

    AUTHORIZED_PROVIDERS = {"groq", "openrouter", "openai"}

    def __init__(self, config_path: Optional[Path] = None, allow_live_calls: bool = False):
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
            return ModelRoute(provider="groq", model="llama-3.3-70b-versatile", temperature=0.5)
        
        route = self.task_routes[task_name]
        if route.provider not in self.AUTHORIZED_PROVIDERS:
            raise ValueError(f"Unauthorized provider '{route.provider}' in route for task '{task_name}'. Authorized: {self.AUTHORIZED_PROVIDERS}")
        return route

    def calculate_cost(self, model_name: str, prompt_tokens: int, completion_tokens: int) -> float:
        clean_model = model_name.split("/")[-1]
        prices = self.pricing.get(clean_model, self.pricing.get(model_name, {}))
        if not prices:
            # Safe conservative estimate for cost tracking
            prices = {"input": 0.50, "output": 1.00}
                
        input_cost = (prompt_tokens / 1_000_000.0) * prices.get("input", 0.0)
        output_cost = (completion_tokens / 1_000_000.0) * prices.get("output", 0.0)
        return round(input_cost + output_cost, 6)

    def execute_text_completion(self, task_name: str, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Executes completion via authorized provider adapter.
        If allow_live_calls is False, safely executes structural offline mock to prevent unauthorized spending."""
        route = self.get_route(task_name)
        creds = self.get_available_credentials()

        provider = route.provider
        model = route.model

        # Fallback resolution to available authorized provider only
        if not creds.get(provider):
            fb_provider = route.fallback_provider
            fb_model = route.fallback_model
            if fb_provider and fb_provider in self.AUTHORIZED_PROVIDERS and creds.get(fb_provider):
                provider = fb_provider
                model = fb_model or model
            else:
                # Find any authorized available provider
                avail = [p for p, ok in creds.items() if ok]
                if not avail:
                    raise PermissionError(f"No authorized external providers available for task '{task_name}'. Configured: {self.AUTHORIZED_PROVIDERS}")
                provider = avail[0]
                model = "llama-3.3-70b-versatile" if provider == "groq" else ("gpt-4o-mini" if provider == "openai" else "deepseek/deepseek-chat")

        # Offline Mock Mode (Protects user budget until explicit authorization)
        if not self.allow_live_calls:
            mock_p_tok = len(prompt.split()) + 40
            mock_c_tok = 150
            cost = self.calculate_cost(model, mock_p_tok, mock_c_tok)
            return {
                "task": task_name,
                "provider": f"{provider} (mock_mode)",
                "model": model,
                "prompt_tokens": mock_p_tok,
                "completion_tokens": mock_c_tok,
                "total_tokens": mock_p_tok + mock_c_tok,
                "cost_usd": cost,
                "content": f"[Offline Test Simulation for task {task_name} using {model}]",
                "live_call": False
            }

        # Real Live Adapter Dispatch
        content = ""
        prompt_tokens = 0
        completion_tokens = 0

        try:
            from openai import OpenAI
            api_key = None
            base_url = None

            if provider == "groq":
                api_key = settings.groq_api_key or os.getenv("GROQ_API_KEY")
                base_url = self.providers.get("groq", {}).get("base_url", "https://api.groq.com/openai/v1")
            elif provider == "openrouter":
                api_key = settings.openrouter_api_key or os.getenv("OPENROUTER_API_KEY")
                base_url = self.providers.get("openrouter", {}).get("base_url", "https://openrouter.ai/api/v1")
            elif provider == "openai":
                api_key = settings.openai_api_key or os.getenv("OPENAI_API_KEY")
                base_url = self.providers.get("openai", {}).get("base_url", "https://api.openai.com/v1")

            client = OpenAI(api_key=api_key, base_url=base_url, timeout=45.0)
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})

            resp = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=route.temperature
            )
            content = resp.choices[0].message.content or ""
            prompt_tokens = resp.usage.prompt_tokens if resp.usage else len(prompt.split()) * 2
            completion_tokens = resp.usage.completion_tokens if resp.usage else len(content.split()) * 2

        except Exception as e:
            err_str = str(e)
            if "insufficient_quota" in err_str or "credit_balance_exhausted" in err_str:
                raise PermissionError(f"[Quota Exhausted] Provider '{provider}' account has 0 credits remaining.")
            if "401" in err_str or "auth" in err_str.lower():
                raise PermissionError(f"[Auth Failure] Provider '{provider}' authentication failed. Verify environment key.")
            raise RuntimeError(f"Provider '{provider}' call failed for task '{task_name}' ({model}): {err_str}")

        cost = self.calculate_cost(model, prompt_tokens, completion_tokens)

        return {
            "task": task_name,
            "provider": provider,
            "model": model,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
            "cost_usd": cost,
            "content": content.strip(),
            "live_call": True
        }
