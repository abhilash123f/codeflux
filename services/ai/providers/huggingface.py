"""
HuggingFace Inference API provider
"""
import httpx
from .base import BaseProvider
from .mock import MockProvider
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
from utils.prompts import (
    build_review_prompt,
    build_explain_prompt,
    build_refactor_prompt,
    build_test_generation_prompt,
    build_chat_prompt,
)


class HuggingFaceProvider(BaseProvider):
    """HuggingFace Inference API provider implementation"""

    def __init__(self, api_key: str, model: str = None):
        self.api_key = api_key
        self.base_url = "https://api-inference.huggingface.co/models"
        # Use provided model or default to free model
        self.model = model or "mistralai/Mistral-7B-Instruct-v0.3"
        self.mock_fallback = MockProvider()
        print(f"✓ HuggingFace using model: {self.model}")

    async def _call_api(self, prompt: str, max_tokens: int = 2000) -> str:
        """
        Call HuggingFace Inference API with the given prompt.
        TODO: Implement actual HTTP request to HuggingFace API
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.base_url}/{self.model}",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "inputs": prompt,
                        "parameters": {
                            "max_new_tokens": max_tokens,
                            "temperature": 0.7,
                            "return_full_text": False,
                        },
                    },
                    timeout=30.0,
                )
                response.raise_for_status()
                data = response.json()
                return data[0]["generated_text"]
        except Exception as e:
            print(f"HuggingFace API error: {e}")
            raise

    async def complete(self, request: CompleteRequest) -> CompleteResponse:
        try:
            prompt = f"Complete this {request.language} code:\n\n{request.content}"
            completion = await self._call_api(prompt, max_tokens=500)
            return CompleteResponse(completion=completion, mock=False)
        except:
            return await self.mock_fallback.complete(request)

    async def review_file(self, request: ReviewFileRequest) -> ReviewFileResponse:
        try:
            prompt = build_review_prompt(request.content, request.language, request.file_path)
            response = await self._call_api(prompt, max_tokens=2000)
            # TODO: Parse response into Issue objects
            return await self.mock_fallback.review_file(request)
        except:
            return await self.mock_fallback.review_file(request)

    async def explain(self, request: ExplainRequest) -> ExplainResponse:
        try:
            prompt = build_explain_prompt(
                request.content, request.language, request.selection, request.question
            )
            explanation = await self._call_api(prompt, max_tokens=1500)
            return ExplainResponse(explanation=explanation, mock=False)
        except:
            return await self.mock_fallback.explain(request)

    async def refactor(self, request: RefactorRequest) -> RefactorResponse:
        try:
            prompt = build_refactor_prompt(
                request.content, request.language, request.selection, request.goal
            )
            response = await self._call_api(prompt, max_tokens=2000)
            return await self.mock_fallback.refactor(request)
        except:
            return await self.mock_fallback.refactor(request)

    async def generate_tests(self, request: GenerateTestsRequest) -> GenerateTestsResponse:
        try:
            prompt = build_test_generation_prompt(
                request.content, request.language, request.function_name
            )
            test_code = await self._call_api(prompt, max_tokens=2000)
            framework = self._detect_test_framework(request.language)
            return GenerateTestsResponse(test_code=test_code, framework=framework, mock=False)
        except:
            return await self.mock_fallback.generate_tests(request)

    async def chat(self, request: ChatRequest) -> ChatResponse:
        try:
            prompt = build_chat_prompt(request.messages, request.current_file, request.relevant_files)
            message = await self._call_api(prompt, max_tokens=1500)
            return ChatResponse(message=message, mock=False)
        except:
            return await self.mock_fallback.chat(request)

    def _detect_test_framework(self, language: str) -> str:
        frameworks = {
            "typescript": "jest",
            "javascript": "jest",
            "python": "pytest",
            "java": "junit",
            "go": "testing",
        }
        return frameworks.get(language, "unknown")
