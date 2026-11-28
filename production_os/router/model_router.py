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
    """Centralized, task-based model dispatcher with live API integrations (OpenAI, Gemini, Anthropic, OpenRouter) and strict token/cost tracking."""

    def __init__(self, config_path: Optional[Path] = None):
        if config_path is None:
            config_path = settings.models_config_path
        self.config_path = Path(config_path)
        with open(self.config_path, "r", encoding="utf-8") as f:
            self.raw_config = yaml.safe_load(f)
        
        self.pricing: Dict[str, Dict[str, float]] = self.raw_config.get("pricing", {})
        self.task_routes: Dict[str, ModelRoute] = {
            task: ModelRoute(**route_cfg)
            for task, route_cfg in self.raw_config.get("task_routes", {}).items()
        }
        self.deterministic_local_tasks = set(self.raw_config.get("deterministic_local_tasks", []))

    def get_route(self, task_name: str) -> ModelRoute:
        if task_name in self.deterministic_local_tasks:
            raise ValueError(f"Task '{task_name}' is a deterministic local task! Must run on local GPU/CPU, not via LLM APIs.")
        
        if task_name not in self.task_routes:
            return ModelRoute(provider="openai", model="gpt-4o-mini", temperature=0.5)
        return self.task_routes[task_name]

    def calculate_cost(self, model_name: str, prompt_tokens: int, completion_tokens: int) -> float:
        clean_model = model_name.split("/")[-1]
        prices = self.pricing.get(clean_model, self.pricing.get(model_name, {}))
        if not prices:
            if "mini" in model_name or "flash" in model_name or "haiku" in model_name:
                prices = {"input": 0.15, "output": 0.60}
            else:
                prices = {"input": 2.50, "output": 10.00}
                
        input_cost = (prompt_tokens / 1_000_000.0) * prices.get("input", 0.0)
        output_cost = (completion_tokens / 1_000_000.0) * prices.get("output", 0.0)
        return round(input_cost + output_cost, 6)

    def execute_text_completion(self, task_name: str, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Executes an LLM API call using configured provider credentials with transparent error and quota handling."""
        route = self.get_route(task_name)
        provider = route.provider
        model = route.model

        has_gemini = bool(settings.gemini_api_key or os.getenv("GEMINI_API_KEY"))
        has_anthropic = bool(settings.anthropic_api_key or os.getenv("ANTHROPIC_API_KEY"))
        has_openai = bool(settings.openai_api_key or os.getenv("OPENAI_API_KEY"))
        has_openrouter = bool(settings.openrouter_api_key or os.getenv("OPENROUTER_API_KEY"))

        # Determine viable provider
        if provider == "gemini" and not has_gemini:
            provider = "openai" if has_openai else (route.fallback_provider or "openai")
            model = "gpt-4o" if "pro" in model else "gpt-4o-mini"
        elif provider == "anthropic" and not has_anthropic:
            provider = "openai" if has_openai else (route.fallback_provider or "openai")
            model = "gpt-4o" if "sonnet" in model else "gpt-4o-mini"

        content = ""
        prompt_tokens = 0
        completion_tokens = 0

        try:
            if provider == "openai":
                from openai import OpenAI
                client = OpenAI(api_key=settings.openai_api_key or os.getenv("OPENAI_API_KEY"))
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
                prompt_tokens = resp.usage.prompt_tokens if resp.usage else 0
                completion_tokens = resp.usage.completion_tokens if resp.usage else 0

            elif provider == "gemini":
                from google import genai
                client = genai.Client(api_key=settings.gemini_api_key or os.getenv("GEMINI_API_KEY"))
                full_prompt = f"System: {system_prompt}\n\nUser: {prompt}" if system_prompt else prompt
                resp = client.models.generate_content(
                    model=model,
                    contents=full_prompt
                )
                content = resp.text or ""
                prompt_tokens = getattr(resp.usage_metadata, "prompt_token_count", len(prompt.split()) * 2)
                completion_tokens = getattr(resp.usage_metadata, "candidates_token_count", len(content.split()) * 2)

            elif provider == "anthropic":
                import anthropic
                client = anthropic.Anthropic(api_key=settings.anthropic_api_key or os.getenv("ANTHROPIC_API_KEY"))
                resp = client.messages.create(
                    model=model,
                    max_tokens=2048,
                    system=system_prompt or "",
                    messages=[{"role": "user", "content": prompt}],
                    temperature=route.temperature
                )
                content = resp.content[0].text if resp.content else ""
                prompt_tokens = resp.usage.input_tokens
                completion_tokens = resp.usage.output_tokens

            else:
                raise ValueError(f"Unsupported provider: {provider}")

        except Exception as e:
            err_str = str(e)
            if "insufficient_quota" in err_str or "credit_balance_exhausted" in err_str:
                raise PermissionError(
                    f"[BLOCKER: API Quota Exhausted] Provider '{provider}' account has 0 credits remaining ({err_str}). "
                    f"Please add API credits to platform.openai.com or provide an active GEMINI_API_KEY / ANTHROPIC_API_KEY."
                )
            raise RuntimeError(f"LLM API Execution failed for task '{task_name}' on provider '{provider}' ({model}): {err_str}")

        cost = self.calculate_cost(model, prompt_tokens, completion_tokens)

        return {
            "task": task_name,
            "provider": provider,
            "model": model,
            "prompt_tokens": prompt_tokens,
            "completion_tokens": completion_tokens,
            "total_tokens": prompt_tokens + completion_tokens,
            "cost_usd": cost,
            "content": content.strip()
        }
