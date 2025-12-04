"""Test script to verify model configuration"""
from providers import get_provider
from config import get_available_models, get_default_model_id

def test_models():
    models = get_available_models()
    default = get_default_model_id()
    
    print(f"\n{'='*60}")
    print(f"Model Configuration Test")
    print(f"{'='*60}")
    print(f"\nTotal models configured: {len(models)}")
    print(f"Default model: {default}\n")
    
    print("Available models:")
    for model in models:
        badge_emoji = "🆓" if model["badge"] == "Free" else "💰"
        print(f"  {badge_emoji} {model['id']}")
        print(f"     Label: {model['label']}")
        print(f"     Provider: {model['provider']}")
        print(f"     Description: {model['description']}")
        print()
    
    print(f"{'='*60}")
    print("Testing provider factory...")
    print(f"{'='*60}\n")
    
    # Test getting provider for each model
    for model in models[:3]:  # Test first 3 models
        print(f"Testing: {model['id']}")
        provider = get_provider(model['id'])
        print(f"  ✓ Provider: {type(provider).__name__}")
        print(f"  ✓ Model: {provider.model}")
        print()
    
    print(f"{'='*60}")
    print("✅ All tests passed!")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    test_models()
