"""
CodeFlux AI Service - FastAPI backend for AI-powered code analysis
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# Load environment variables from .env file
load_dotenv()

# Debug: Print which provider will be used
google_key = os.getenv("GOOGLE_API_KEY")
openrouter_key = os.getenv("OPENROUTER_API_KEY")
deepseek_key = os.getenv("DEEPSEEK_API_KEY")
hf_key = os.getenv("HF_API_KEY")
print("\n" + "="*60)
print("CodeFlux AI Service - Provider Configuration")
print("="*60)
if google_key:
    print("✓ Primary: Google AI (Gemini) configured")
    print("  Using model: gemini-2.5-flash (Direct API)")
    print("  Note: Latest model, fast and reliable")
elif openrouter_key:
    print("✓ Primary: OpenRouter API configured")
    print("  Using free models via OpenRouter")
    print("  Note: If API calls fail, will fall back to mock mode")
elif deepseek_key:
    print("✓ Primary: DeepSeek API configured")
    print("  Note: If API calls fail (e.g., 402 Payment Required),")
    print("  the service will automatically fall back to mock mode")
elif hf_key:
    print("✓ Primary: HuggingFace API configured")
    print("  Note: If API calls fail, will fall back to mock mode")
else:
    print("⚠ No API keys configured - using Mock provider")
    print("  Add GOOGLE_API_KEY, OPENROUTER_API_KEY, DEEPSEEK_API_KEY, or HF_API_KEY to .env")
    print("  Mock mode provides fake responses for testing")
print("="*60 + "\n")

from models import (
    CompleteRequest,
    CompleteResponse,
    ReviewFileRequest,
    ReviewFileResponse,
    ExplainRequest,
    ExplainResponse,
    RefactorRequest,
    RefactorResponse,
    GenerateTestsRequest,
    GenerateTestsResponse,
    ChatRequest,
    ChatResponse,
)
from providers import get_provider

app = FastAPI(title="CodeFlux AI Service", version="1.0.0")

# CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"service": "CodeFlux AI", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.get("/provider-info")
async def provider_info():
    """Debug endpoint to check which provider is active"""
    openrouter_key = os.getenv("OPENROUTER_API_KEY")
    deepseek_key = os.getenv("DEEPSEEK_API_KEY")
    hf_key = os.getenv("HF_API_KEY")
    
    provider_type = "mock"
    if openrouter_key:
        provider_type = "openrouter"
    elif deepseek_key:
        provider_type = "deepseek"
    elif hf_key:
        provider_type = "huggingface"
    
    return {
        "provider": provider_type,
        "openrouter_configured": bool(openrouter_key),
        "deepseek_configured": bool(deepseek_key),
        "huggingface_configured": bool(hf_key),
        "priority": "OpenRouter > DeepSeek > HuggingFace > Mock",
        "note": "Mock provider is used when no API keys are configured"
    }


@app.get("/models")
async def get_models():
    """Get list of available AI models"""
    from config import get_available_models, get_default_model_id
    return {
        "models": get_available_models(),
        "default": get_default_model_id()
    }


@app.post("/complete", response_model=CompleteResponse)
async def complete(request: CompleteRequest):
    """Code completion endpoint"""
    try:
        provider = get_provider(request.model_id)
        result = await provider.complete(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/review-file", response_model=ReviewFileResponse)
async def review_file(request: ReviewFileRequest):
    """AI code review endpoint"""
    try:
        provider = get_provider(request.model_id)
        result = await provider.review_file(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/explain", response_model=ExplainResponse)
async def explain(request: ExplainRequest):
    """Code explanation endpoint"""
    try:
        provider = get_provider(request.model_id)
        result = await provider.explain(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/refactor", response_model=RefactorResponse)
async def refactor(request: RefactorRequest):
    """Code refactoring endpoint"""
    try:
        provider = get_provider(request.model_id)
        result = await provider.refactor(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/generate-tests", response_model=GenerateTestsResponse)
async def generate_tests(request: GenerateTestsRequest):
    """Test generation endpoint"""
    try:
        provider = get_provider(request.model_id)
        result = await provider.generate_tests(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Repo-aware chat endpoint"""
    try:
        provider = get_provider(request.model_id)
        result = await provider.chat(request)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
