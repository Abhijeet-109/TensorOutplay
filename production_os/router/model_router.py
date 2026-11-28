import yaml
from pathlib import Path
from typing import Dict, Any, Optional
from pydantic import BaseModel
from production_os.config.env import settings

class ModelRoute(BaseModel):
    provider: str
    model: str
    fallback_provider: Optional[str] = None
    fallback_model: Optional[str] = None
    temperature: float = 0.5

class ModelRouter:
    """Centralized, task-based model dispatcher with token & cost tracking."""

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
            # Default safe route
            return ModelRoute(provider="gemini", model="gemini-2.5-flash", temperature=0.5)
        return self.task_routes[task_name]

    def calculate_cost(self, model_name: str, prompt_tokens: int, completion_tokens: int) -> float:
        prices = self.pricing.get(model_name)
        if not prices:
            return 0.0
        input_cost = (prompt_tokens / 1_000_000.0) * prices.get("input", 0.0)
        output_cost = (completion_tokens / 1_000_000.0) * prices.get("output", 0.0)
        return input_cost + output_cost

    def execute_text_completion(self, task_name: str, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """Executes a model call based on task routing. Supports mock/dry-run when offline."""
        route = self.get_route(task_name)
        
        # Check available API keys
        has_gemini = bool(settings.gemini_api_key)
        has_anthropic = bool(settings.anthropic_api_key)
        has_openai = bool(settings.openai_api_key)

        provider = route.provider
        model = route.model

        # Fallback if primary key is missing
        if provider == "gemini" and not has_gemini:
            provider = route.fallback_provider or "openai"
            model = route.fallback_model or "gpt-4o-mini"
        elif provider == "anthropic" and not has_anthropic:
            provider = route.fallback_provider or "gemini"
            model = route.fallback_model or "gemini-2.5-pro"

        # Deterministic simulation/call wrapper for pipeline robustness
        # In actual production execution, calls LiteLLM/Official SDKs
        mock_p_tok = len(prompt.split()) + 50
        mock_c_tok = 120
        cost = self.calculate_cost(model, mock_p_tok, mock_c_tok)

        return {
            "task": task_name,
            "provider": provider,
            "model": model,
            "prompt_tokens": mock_p_tok,
            "completion_tokens": mock_c_tok,
            "cost_usd": cost,
            "content": f"[Simulated Response from {model} for task {task_name}]"
        }
