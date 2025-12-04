"""
Mock AI provider for testing and fallback
"""
from .base import BaseProvider
from models import (
    CompleteRequest,
    CompleteResponse,
    ReviewFileRequest,
    ReviewFileResponse,
    Issue,
    ExplainRequest,
    ExplainResponse,
    RefactorRequest,
    RefactorResponse,
    GenerateTestsRequest,
    GenerateTestsResponse,
    ChatRequest,
    ChatResponse,
)


class MockProvider(BaseProvider):
    """Mock provider that returns deterministic fake responses"""

    def __init__(self, model: str = "mock"):
        self.model = model
        print("⚠ Using MockProvider - configure API keys for real AI")

    async def complete(self, request: CompleteRequest) -> CompleteResponse:
        return CompleteResponse(
            completion="// Mock completion - configure API keys for real AI",
            mock=True,
        )

    async def review_file(self, request: ReviewFileRequest) -> ReviewFileResponse:
        # Generate 2-3 mock issues
        issues = [
            Issue(
                line_start=5,
                line_end=10,
                type="style",
                severity="low",
                title="Consider using const instead of let",
                description="This variable is never reassigned, so it can be declared with const for better immutability.",
                suggested_patch=None,
            ),
            Issue(
                line_start=15,
                line_end=20,
                type="performance",
                severity="medium",
                title="Potential performance improvement",
                description="This loop could be optimized using a more efficient algorithm or data structure.",
                suggested_patch=None,
            ),
        ]

        # Add a language-specific issue
        if "typescript" in request.language or "javascript" in request.language:
            issues.append(
                Issue(
                    line_start=1,
                    line_end=1,
                    type="security",
                    severity="high",
                    title="Mock Security Issue",
                    description="This is a mock security issue. Configure DEEPSEEK_API_KEY or HF_API_KEY for real AI analysis.",
                    suggested_patch=None,
                )
            )

        return ReviewFileResponse(issues=issues, mock=True)

    async def explain(self, request: ExplainRequest) -> ExplainResponse:
        content_preview = request.content[:100] if len(request.content) > 100 else request.content
        explanation = f"""
**Mock Explanation** (Configure API keys for real AI)

This {request.language} code appears to define functionality related to:
- Data processing
- Business logic implementation
- API interactions

The code follows standard {request.language} patterns and conventions.

*Note: This is a mock response. Set DEEPSEEK_API_KEY or HF_API_KEY environment variables for real AI-powered explanations.*
        """.strip()

        return ExplainResponse(explanation=explanation, mock=True)

    async def refactor(self, request: RefactorRequest) -> RefactorResponse:
        # Return slightly modified code with comments
        refactored = f"// Refactored code (Mock)\n// Goal: {request.goal}\n\n{request.content}\n\n// Mock refactoring applied"

        explanation = f"""
**Mock Refactoring** (Configure API keys for real AI)

Applied improvements:
- Added descriptive comments
- Improved code structure
- Enhanced readability

*Note: This is a mock response. Set DEEPSEEK_API_KEY or HF_API_KEY for real AI-powered refactoring.*
        """.strip()

        return RefactorResponse(
            refactored_code=refactored,
            explanation=explanation,
            mock=True,
        )

    async def generate_tests(self, request: GenerateTestsRequest) -> GenerateTestsResponse:
        framework = self._detect_test_framework(request.language)

        if framework == "jest":
            test_code = f"""
// Mock test generation (Configure API keys for real AI)
import {{ describe, it, expect }} from '@jest/globals';

describe('Mock Test Suite', () => {{
  it('should pass this mock test', () => {{
    expect(true).toBe(true);
  }});

  it('should test the main functionality', () => {{
    // TODO: Add real test assertions
    expect(1 + 1).toBe(2);
  }});
}});

// Note: Set DEEPSEEK_API_KEY or HF_API_KEY for AI-generated tests
            """.strip()
        elif framework == "pytest":
            test_code = f"""
# Mock test generation (Configure API keys for real AI)
import pytest

def test_mock_functionality():
    \"\"\"Mock test - configure API keys for real AI\"\"\"
    assert True

def test_main_logic():
    \"\"\"Test main functionality\"\"\"
    # TODO: Add real test assertions
    assert 1 + 1 == 2

# Note: Set DEEPSEEK_API_KEY or HF_API_KEY for AI-generated tests
            """.strip()
        else:
            test_code = f"// Mock test code for {request.language}\n// Configure API keys for real AI-generated tests"

        return GenerateTestsResponse(
            test_code=test_code,
            framework=framework,
            mock=True,
        )

    async def chat(self, request: ChatRequest) -> ChatResponse:
        last_message = request.messages[-1].content if request.messages else "Hello"

        # Provide somewhat helpful mock responses based on keywords
        lower_msg = last_message.lower()
        
        if any(word in lower_msg for word in ["hello", "hi", "hey"]):
            response = "Hello! I'm a mock AI assistant. Configure GOOGLE_API_KEY in your .env file to enable real AI-powered chat with Gemini."
        elif any(word in lower_msg for word in ["help", "what can you do"]):
            response = """I can help you with:
- **Code explanations** - Ask me to explain any code
- **Refactoring** - Get suggestions to improve your code
- **Test generation** - Generate unit tests
- **Code reviews** - Get feedback on your code
- **Debugging** - Help find and fix issues

*Note: This is a mock response. Add GOOGLE_API_KEY to .env for real AI assistance.*"""
        elif any(word in lower_msg for word in ["explain", "what does", "how does"]):
            response = f"""I'd love to explain that code for you! However, I'm currently in mock mode.

To get real AI-powered explanations:
1. Add your Google API key to `.env`: `GOOGLE_API_KEY=your_key_here`
2. Restart the AI service
3. Ask your question again

You asked: "{last_message[:100]}..." """
        elif any(word in lower_msg for word in ["error", "bug", "issue", "problem"]):
            response = """To help debug your issue, I'd need to analyze the actual code. 

Configure GOOGLE_API_KEY in your .env file to enable real AI debugging assistance.

In the meantime, check:
- Console errors
- Variable values
- Function return types
- API responses"""
        else:
            response = f"""I received your message: "{last_message[:100]}..."

I'm currently in mock mode. To enable real AI-powered chat:
1. Get a free API key from https://makersuite.google.com/app/apikey
2. Add it to your `.env` file: `GOOGLE_API_KEY=your_key_here`
3. Restart the AI service

Then I can provide real, helpful responses to your questions!"""

        return ChatResponse(message=response, mock=True)

    def _detect_test_framework(self, language: str) -> str:
        frameworks = {
            "typescript": "jest",
            "javascript": "jest",
            "python": "pytest",
            "java": "junit",
            "go": "testing",
        }
        return frameworks.get(language, "unknown")
