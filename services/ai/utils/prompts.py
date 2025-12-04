"""
Prompt templates for AI providers
"""
from typing import List, Optional


def build_review_prompt(content: str, language: str, file_path: str) -> str:
    """Build prompt for code review"""
    return f"""
You are an expert code reviewer. Analyze the following {language} code from {file_path} and identify issues.

Focus on:
- Security vulnerabilities
- Performance problems
- Code style and best practices
- Potential bugs
- Maintainability concerns

For each issue, provide:
- Line range (start and end)
- Type (security, performance, style, bug, maintainability)
- Severity (low, medium, high, critical)
- Title (brief description)
- Detailed description
- Suggested fix if applicable

Code:
```{language}
{content}
```

Return your analysis as a structured list of issues in JSON format.
""".strip()


def build_explain_prompt(
    content: str, language: str, selection: Optional[str] = None, question: Optional[str] = None
) -> str:
    """Build prompt for code explanation"""
    code_to_explain = selection if selection else content
    question_part = f"\n\nSpecific question: {question}" if question else ""

    return f"""
You are an expert programmer. Explain the following {language} code in clear, concise terms.

Code:
```{language}
{code_to_explain}
```
{question_part}

Provide:
1. High-level overview of what the code does
2. Key components and their purposes
3. Important patterns or techniques used
4. Any potential issues or improvements

Keep the explanation accessible but technically accurate.
""".strip()


def build_refactor_prompt(
    content: str, language: str, selection: Optional[str] = None, goal: Optional[str] = None
) -> str:
    """Build prompt for code refactoring"""
    code_to_refactor = selection if selection else content
    goal_part = goal if goal else "improve readability, maintainability, and performance"

    return f"""
You are an expert programmer. Refactor the following {language} code to {goal_part}.

Original code:
```{language}
{code_to_refactor}
```

Provide:
1. The refactored code
2. Explanation of changes made
3. Benefits of the refactoring

Maintain the same functionality while improving code quality.
Return the refactored code in a code block, followed by the explanation.
""".strip()


def build_test_generation_prompt(
    content: str, language: str, function_name: Optional[str] = None
) -> str:
    """Build prompt for test generation"""
    target = f"the function '{function_name}'" if function_name else "the code"

    return f"""
You are an expert test engineer. Generate comprehensive unit tests for {target} in the following {language} code.

Code:
```{language}
{content}
```

Generate tests that:
1. Cover happy path scenarios
2. Test edge cases
3. Validate error handling
4. Check boundary conditions

Use appropriate testing framework for {language} (e.g., Jest for TypeScript/JavaScript, pytest for Python).
Return only the test code, properly formatted and ready to use.
""".strip()


def build_chat_prompt(
    messages: List[dict], current_file: Optional[str] = None, relevant_files: Optional[List[str]] = None
) -> str:
    """Build prompt for chat interaction"""
    context_parts = []

    if current_file:
        context_parts.append(f"Current file: {current_file}")

    if relevant_files:
        files_list = ", ".join(relevant_files)
        context_parts.append(f"Relevant files: {files_list}")

    context = "\n".join(context_parts) if context_parts else "General coding assistance"

    # Build conversation history
    conversation = []
    for msg in messages:
        role = msg.get("role", "user")
        content = msg.get("content", "")
        if role == "user":
            conversation.append(f"User: {content}")
        else:
            conversation.append(f"Assistant: {content}")

    conversation_text = "\n\n".join(conversation)

    return f"""You are an expert AI coding assistant. Help the user with their code-related questions.

Context: {context}

Conversation history:
{conversation_text}

Provide clear, helpful responses. You can:
- Explain code and concepts
- Suggest improvements and best practices
- Help debug issues
- Answer questions about programming
- Provide code examples when helpful

Keep responses concise but informative. Use markdown formatting for better readability.""".strip()
