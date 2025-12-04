"""
Google AI (Gemini) API provider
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


class GoogleProvider(BaseProvider):
    """Google AI (Gemini) API provider implementation"""

    def __init__(self, api_key: str, model: str = None):
        self.api_key = api_key
        self.base_url = "https://generativelanguage.googleapis.com/v1"
        # Use provided model or default to Gemini 2.5 Flash
        self.model = model or "gemini-2.5-flash"
        self.mock_fallback = MockProvider()
        print(f"✓ Google AI using model: {self.model}")

    async def _call_api(self, prompt: str, max_tokens: int = 2000) -> str:
        """
        Call Google AI API with the given prompt.
        """
        try:
            async with httpx.AsyncClient() as client:
                url = f"{self.base_url}/models/{self.model}:generateContent?key={self.api_key}"
                response = await client.post(
                    url,
                    headers={"Content-Type": "application/json"},
                    json={
                        "contents": [{"parts": [{"text": prompt}]}],
                        "generationConfig": {
                            "maxOutputTokens": max_tokens,
                            "temperature": 0.7,
                        },
                    },
                    timeout=60.0,
                )

                # Debug: print response details
                print(f"Google AI Response Status: {response.status_code}")
                if response.status_code != 200:
                    print(f"Google AI Response Body: {response.text}")

                response.raise_for_status()
                data = response.json()
                
                # Extract text from Google AI response format
                if "candidates" in data and len(data["candidates"]) > 0:
                    candidate = data["candidates"][0]
                    
                    # Check for finish reason issues
                    finish_reason = candidate.get("finishReason", "")
                    if finish_reason == "MAX_TOKENS":
                        print("⚠ Google AI: Response truncated (MAX_TOKENS)")
                        print("  Increase max_tokens or simplify the request")
                    
                    if "content" in candidate and "parts" in candidate["content"]:
                        parts = candidate["content"]["parts"]
                        if len(parts) > 0 and "text" in parts[0]:
                            return parts[0]["text"]
                    
                    # If no parts, check if there's a safety issue or other reason
                    if finish_reason:
                        raise Exception(f"Google AI finished with reason: {finish_reason}")
                
                raise Exception("Unexpected response format from Google AI")
                
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 429:
                print("⚠ Google AI: Rate Limit (429)")
                print("  Too many requests, please wait")
                print("  Falling back to mock provider...")
            elif e.response.status_code == 403:
                print("⚠ Google AI: API Key Invalid (403)")
                print("  Check your API key at: https://makersuite.google.com/app/apikey")
                print("  Falling back to mock provider...")
            else:
                print(f"Google AI error: {e}")
            raise
        except Exception as e:
            print(f"Google AI error: {e}")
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
            response = await self._call_api(prompt, max_tokens=4000)

            # Try to extract JSON from markdown code blocks
            import re
            import json
            from models import Issue
            
            # Look for JSON in code blocks
            json_match = re.search(r'```(?:json)?\s*(\[.*?\])\s*```', response, re.DOTALL)
            
            if json_match:
                try:
                    # Parse the JSON array
                    json_str = json_match.group(1)
                    issues_data = json.loads(json_str)
                    
                    # Convert to Issue objects
                    issues = []
                    for item in issues_data:
                        # Parse line range
                        line_range = item.get('line_range', '1-1')
                        if '-' in line_range:
                            start, end = line_range.split('-')
                            line_start = int(start)
                            line_end = int(end)
                        else:
                            line_start = line_end = int(line_range)
                        
                        issues.append(Issue(
                            line_start=line_start,
                            line_end=line_end,
                            type=item.get('type', 'analysis').lower(),
                            severity=item.get('severity', 'info').lower(),
                            title=item.get('title', 'Issue'),
                            description=item.get('detailed_description', item.get('description', '')),
                            suggested_patch=item.get('suggested_fix'),
                        ))
                    
                    return ReviewFileResponse(issues=issues, mock=False)
                except (json.JSONDecodeError, ValueError) as e:
                    print(f"Failed to parse JSON from response: {e}")
            
            # Fallback: return as single issue with full response
            issues = [
                Issue(
                    line_start=1,
                    line_end=10,
                    type="analysis",
                    severity="info",
                    title="AI Code Review",
                    description=response,
                    suggested_patch=None,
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
            explanation = await self._call_api(prompt, max_tokens=8000)
            return ExplainResponse(explanation=explanation, mock=False)
        except:
            return await self.mock_fallback.explain(request)

    async def refactor(self, request: RefactorRequest) -> RefactorResponse:
        try:
            prompt = build_refactor_prompt(
                request.content, request.language, request.selection, request.goal
            )
            response = await self._call_api(prompt, max_tokens=4000)

            # Try to extract code blocks from response
            import re

            code_blocks = re.findall(r"```(?:\w+)?\n(.*?)```", response, re.DOTALL)

            if code_blocks:
                refactored_code = code_blocks[0].strip()
                # Remove code block from explanation
                explanation = re.sub(r"```(?:\w+)?\n.*?```", "", response, flags=re.DOTALL).strip()
            else:
                # No code block found, use original with comment
                refactored_code = f"// AI Suggestion:\n// {response[:200]}...\n\n{request.content}"
                explanation = response

            return RefactorResponse(
                refactored_code=refactored_code,
                explanation=explanation or "AI-suggested refactoring",
                mock=False,
            )
        except Exception as e:
            print(f"Refactor error: {e}")
            return await self.mock_fallback.refactor(request)

    async def generate_tests(self, request: GenerateTestsRequest) -> GenerateTestsResponse:
        try:
            prompt = build_test_generation_prompt(
                request.content, request.language, request.function_name
            )
            response = await self._call_api(prompt, max_tokens=8000)
            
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
            # Convert messages to dict format if they're Pydantic models
            messages_dict = []
            for msg in request.messages:
                if hasattr(msg, 'model_dump'):
                    messages_dict.append(msg.model_dump())
                elif isinstance(msg, dict):
                    messages_dict.append(msg)
                else:
                    messages_dict.append({"role": msg.role, "content": msg.content})
            
            prompt = build_chat_prompt(
                messages_dict, request.current_file, request.relevant_files
            )
            message = await self._call_api(prompt, max_tokens=2000)
            return ChatResponse(message=message, mock=False)
        except Exception as e:
            print(f"Chat error: {e}")
            print("  Falling back to mock provider...")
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
