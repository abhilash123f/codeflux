"""
AI Provider abstraction layer
"""
import os
from typing import Optional
from .openrouter import OpenRouterProvider
from .deepseek import DeepSeekProvider
from .huggingface import HuggingFaceProvider
from .google import GoogleProvider
from .mock import MockProvider
from config import get_model_config, get_default_model_id


def get_provider(model_id: Optional[str] = None):
    """
    Returns the appropriate AI provider based on model_id or available API keys.
    If model_id is provided, uses that model's provider.
    Otherwise falls back to priority: OpenRouter > DeepSeek > HuggingFace > Mock
    """
    # If model_id is provided, use that model's provider
    if model_id:
        model_config = get_model_config(model_id)
        if model_config:
            provider_type = model_config["provider"]
            model_name = model_config.get("model_name")
            
            if provider_type == "google":
                api_key = os.getenv("GOOGLE_API_KEY")
                if api_key:
                    return GoogleProvider(api_key=api_key, model=model_name)
            elif provider_type == "openrouter":
                api_key = os.getenv("OPENROUTER_API_KEY")
                if api_key:
                    return OpenRouterProvider(api_key=api_key, model=model_name)
            elif provider_type == "deepseek":
                api_key = os.getenv("DEEPSEEK_API_KEY")
                if api_key:
                    return DeepSeekProvider(api_key=api_key, model=model_name)
            elif provider_type == "huggingface":
                api_key = os.getenv("HF_API_KEY")
                if api_key:
                    return HuggingFaceProvider(api_key=api_key, model=model_name)
    
    # Fallback to default provider based on available API keys
    google_key = os.getenv("GOOGLE_API_KEY")
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    deepseek_key = os.getenv("DEEPSEEK_API_KEY")
    hf_key = os.getenv("HF_API_KEY")

    if google_key:
        return GoogleProvider(api_key=google_key)
    elif openrouter_key:
        return OpenRouterProvider(api_key=openrouter_key)
    elif deepseek_key:
        return DeepSeekProvider(api_key=deepseek_key)
    elif hf_key:
        return HuggingFaceProvider(api_key=hf_key)
    else:
        return MockProvider()
