import os
import yaml
import time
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
    """

    AUTHORIZED_PROVIDERS = {"groq", "openrouter", "openai"}

    def __init__(self, config_path: Optional[Path] = None, allow_live_calls: bool = True):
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
            return ModelRoute(provider="openrouter", model="meta-llama/llama-3.3-70b-instruct", temperature=0.5)
        
        route = self.task_routes[task_name]
        if route.provider not in self.AUTHORIZED_PROVIDERS:
            raise ValueError(f"Unauthorized provider '{route.provider}' in route for task '{task_name}'. Authorized: {self.AUTHORIZED_PROVIDERS}")
        return route

    def calculate_cost(self, model_name: str, prompt_tokens: int, completion_tokens: int) -> float:
        clean_model = model_name.split("/")[-1]
        prices = self.pricing.get(clean_model, self.pricing.get(model_name, {}))
        if not prices:
            prices = {"input": 0.40, "output": 0.40}
                
        input_cost = (prompt_tokens / 1_000_000.0) * prices.get("input", 0.0)
        output_cost = (completion_tokens / 1_000_000.0) * prices.get("output", 0.0)
        return round(input_cost + output_cost, 6)

    def _call_provider(self, provider: str, model: str, temperature: float, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Low-level provider dispatcher using official interfaces."""
        content = ""
        prompt_tokens = 0
        completion_tokens = 0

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
            prompt_tokens = resp.usage.prompt_tokens if resp.usage else len(prompt.split()) * 2
            completion_tokens = resp.usage.completion_tokens if resp.usage else len(content.split()) * 2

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
            prompt_tokens = resp.usage.prompt_tokens if resp.usage else len(prompt.split()) * 2
            completion_tokens = resp.usage.completion_tokens if resp.usage else len(content.split()) * 2

        else:
            raise ValueError(f"Unsupported provider: {provider}")

        cost = self.calculate_cost(model, prompt_tokens, completion_tokens)
        return {
            "provider": provider,
            "model": model,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
            "cost_usd": cost,
            "content": content.strip(),
            "live_call": True
        }

    def execute_text_completion(self, task_name: str, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Executes a completion with automatic fallback to next configured authorized provider on failure."""
        route = self.get_route(task_name)
        creds = self.get_available_credentials()

        # Build candidate chain
        candidates = []
        if creds.get(route.provider):
            candidates.append((route.provider, route.model))
        if route.fallback_provider and creds.get(route.fallback_provider) and route.fallback_provider in self.AUTHORIZED_PROVIDERS:
            candidates.append((route.fallback_provider, route.fallback_model or route.model))

        # Add remaining authorized available providers as safety chain
        for p in ["openrouter", "groq", "openai"]:
            if creds.get(p) and not any(c[0] == p for c in candidates):
                m = "meta-llama/llama-3.3-70b-instruct" if p == "openrouter" else ("qwen/qwen3.8-27b" if p == "groq" else "gpt-4o-mini")
                candidates.append((p, m))

        if not candidates:
            raise PermissionError(f"No authorized external providers available for task '{task_name}'. Available: {creds}")

        # If live calls disabled (e.g. unit testing sandbox)
        if not self.allow_live_calls:
            prov, mod = candidates[0]
            mock_p_tok = len(prompt.split()) + 40
            mock_c_tok = 150
            cost = self.calculate_cost(mod, mock_p_tok, mock_c_tok)
            return {
                "task": task_name,
                "provider": f"{prov} (mock_mode)",
                "model": mod,
                "prompt_tokens": mock_p_tok,
                "completion_tokens": mock_c_tok,
                "total_tokens": mock_p_tok + mock_c_tok,
                "cost_usd": cost,
                "content": f"[Offline Test Simulation for task {task_name} using {mod}]",
                "live_call": False
            }

        last_error = None
        for provider, model in candidates:
            try:
                res = self._call_provider(provider, model, route.temperature, prompt, system_prompt)
                res["task"] = task_name
                return res
            except Exception as e:
                last_error = e
                # Fallback to next candidate in chain

        raise RuntimeError(f"All authorized provider candidates failed for task '{task_name}'. Last error: {str(last_error)}")
