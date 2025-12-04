"""
AI Models Configuration
"""
import os
from typing import List, Dict, Optional

# Available models configuration
MODELS = [
    {
        "id": "google-gemini-flash",
        "label": "Google Gemini 2.5 Flash",
        "provider": "google",
        "model_name": "gemini-2.5-flash",
        "badge": "Free",
        "description": "Latest and fastest (Direct API)",
    },
    {
        "id": "google-gemini-pro",
        "label": "Google Gemini 1.5 Pro",
        "provider": "google",
        "model_name": "gemini-1.5-pro-latest",
        "badge": "Free",
        "description": "Most capable (Direct API)",
    },
    {
        "id": "openrouter-gemini-flash",
        "label": "Gemini Flash (via OpenRouter)",
        "provider": "openrouter",
        "model_name": "google/gemini-flash-1.5-8b",
        "badge": "Free",
        "description": "Via OpenRouter",
    },
    {
        "id": "openrouter-phi3",
        "label": "Microsoft Phi-3 Mini",
        "provider": "openrouter",
        "model_name": "microsoft/phi-3-mini-128k-instruct:free",
        "badge": "Free",
        "description": "Good for code",
    },
    {
        "id": "openrouter-qwen",
        "label": "Qwen 2.5 Coder",
        "provider": "openrouter",
        "model_name": "qwen/qwen-2.5-coder-32b-instruct",
        "badge": "Free",
        "description": "Code specialist",
    },
    {
        "id": "deepseek-coder",
        "label": "DeepSeek Coder",
        "provider": "deepseek",
        "model_name": "deepseek-coder",
        "badge": "Paid",
        "description": "Best quality",
    },
    {
        "id": "deepseek-chat",
        "label": "DeepSeek Chat",
        "provider": "deepseek",
        "model_name": "deepseek-chat",
        "badge": "Paid",
        "description": "Conversational",
    },
    {
        "id": "huggingface-mistral",
        "label": "Mistral 7B",
        "provider": "huggingface",
        "model_name": "mistralai/Mistral-7B-Instruct-v0.3",
        "badge": "Free",
        "description": "Open source",
    },
]

# Default model if none specified
DEFAULT_MODEL_ID = os.getenv("DEFAULT_MODEL_ID", "google-gemini-flash")


def get_model_config(model_id: str) -> Optional[Dict]:
    """Get configuration for a specific model"""
    for model in MODELS:
        if model["id"] == model_id:
            return model
    return None


def get_available_models() -> List[Dict]:
    """Get list of all available models"""
    return MODELS


def get_default_model_id() -> str:
    """Get the default model ID"""
    return DEFAULT_MODEL_ID
