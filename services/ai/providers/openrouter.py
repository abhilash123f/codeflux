"""
OpenRouter API provider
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


class OpenRouterProvider(BaseProvider):
    """OpenRouter API provider implementation"""

    def __init__(self, api_key: str, model: str = None):
        self.api_key = api_key
        self.base_url = "https://openrouter.ai"
        # Use provided model or default to free model
        self.model = model or "google/gemini-flash-1.5-8b"
        self.mock_fallback = MockProvider()
        
        # Debug: verify API key format
        if not api_key.startswith("sk-or-v1-"):
            print(f"⚠ Warning: OpenRouter API key should start with 'sk-or-v1-'")
            print(f"  Your key starts with: {api_key[:10]}...")
        else:
            print(f"✓ OpenRouter API key format looks correct")
            print(f"✓ Using model: {self.model}")

    async def _call_api(self, prompt: str, max_tokens: int = 2000) -> str:
        """
        Call OpenRouter API with the given prompt.
        OpenRouter uses OpenAI-compatible API format
        """
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                        "HTTP-Referer": "http://localhost:3000",
                        "X-Title": "CodeFlux",
                    },
                    json={
                        "model": self.model,
                        "messages": [{"role": "user", "content": prompt}],
                        "max_tokens": max_tokens,
                        "temperature": 0.7,
                    },
                    timeout=60.0,
                )
                
                # Debug: print response details
                print(f"OpenRouter Response Status: {response.status_code}")
                if response.status_code != 200:
                    print(f"OpenRouter Response Body: {response.text}")
                
                response.raise_for_status()
                data = response.json()
                return data["choices"][0]["message"]["content"]
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 402:
                print("⚠ OpenRouter API: Payment Required (402)")
                print("  Your API key is valid but needs credits")
                print("  Or switch to a free model")
                print("  Falling back to mock provider...")
            elif e.response.status_code == 429:
                print("⚠ OpenRouter API: Rate Limit (429)")
                print("  Too many requests, please wait")
                print("  Falling back to mock provider...")
            else:
                print(f"OpenRouter API error: {e}")
            raise
        except Exception as e:
            print(f"OpenRouter API error: {e}")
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
            
            # For now, return the AI response as a single issue
            # TODO: Parse structured response into multiple issues
            from models import Issue
            issues = [
                Issue(
                    line_start=1,
                    line_end=10,
                    type="analysis",
                    severity="info",
                    title="AI Code Review",
                    description=response,
                    suggested_patch=None
                )
            ]
            return ReviewFileResponse(issues=issues, mock=False)
        except Exception as e:
            print(f"Review file error: {e}")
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
            
            # Try to extract code blocks from response
            # Look for code between ``` markers
            import re
            code_blocks = re.findall(r'```(?:\w+)?\n(.*?)```', response, re.DOTALL)
            
            if code_blocks:
                refactored_code = code_blocks[0].strip()
                # Remove code block from explanation
                explanation = re.sub(r'```(?:\w+)?\n.*?```', '', response, flags=re.DOTALL).strip()
            else:
                # No code block found, use original with comment
                refactored_code = f"// AI Suggestion:\n// {response[:200]}...\n\n{request.content}"
                explanation = response
            
            return RefactorResponse(
                refactored_code=refactored_code,
                explanation=explanation or "AI-suggested refactoring",
                mock=False
            )
        except Exception as e:
            print(f"Refactor error: {e}")
            return await self.mock_fallback.refactor(request)

    async def generate_tests(self, request: GenerateTestsRequest) -> GenerateTestsResponse:
        try:
            prompt = build_test_generation_prompt(
                request.content, request.language, request.function_name
            )
            response = await self._call_api(prompt, max_tokens=2000)
            
            # Extract code from markdown if present
            import re
            code_blocks = re.findall(r"```(?:\w+)?\n(.*?)```", response, re.DOTALL)
            if code_blocks:
                test_code = code_blocks[0].strip()
            else:
                test_code = response
            
            framework = self._detect_test_framework(request.language)
            return GenerateTestsResponse(test_code=test_code, framework=framework, mock=False)
        except Exception as e:
            print(f"Generate tests error: {e}")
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
