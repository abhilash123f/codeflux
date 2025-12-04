"""
Pydantic models for AI service requests and responses
"""
from typing import List, Optional
from pydantic import BaseModel


# Complete
class CompleteRequest(BaseModel):
    content: str
    line: int
    column: int
    language: str
    instructions: Optional[str] = None
    model_id: Optional[str] = None


class CompleteResponse(BaseModel):
    completion: str
    mock: bool = False


# Review File
class ReviewFileRequest(BaseModel):
    file_path: str
    content: str
    language: str
    model_id: Optional[str] = None


class Issue(BaseModel):
    line_start: int
    line_end: int
    type: str  # e.g., "security", "performance", "style", "bug"
    severity: str  # "low", "medium", "high", "critical"
    title: str
    description: str
    suggested_patch: Optional[str] = None


class ReviewFileResponse(BaseModel):
    issues: List[Issue]
    mock: bool = False


# Explain
class ExplainRequest(BaseModel):
    content: str
    language: str
    selection: Optional[str] = None
    question: Optional[str] = None
    model_id: Optional[str] = None


class ExplainResponse(BaseModel):
    explanation: str
    mock: bool = False


# Refactor
class RefactorRequest(BaseModel):
    content: str
    language: str
    selection: Optional[str] = None
    goal: Optional[str] = "improve readability and maintainability"
    model_id: Optional[str] = None


class RefactorResponse(BaseModel):
    refactored_code: str
    explanation: str
    mock: bool = False


# Generate Tests
class GenerateTestsRequest(BaseModel):
    content: str
    language: str
    function_name: Optional[str] = None
    model_id: Optional[str] = None


class GenerateTestsResponse(BaseModel):
    test_code: str
    framework: str  # e.g., "jest", "pytest", "junit"
    mock: bool = False


# Chat
class ChatMessage(BaseModel):
    role: str  # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    current_file: Optional[str] = None
    relevant_files: Optional[List[str]] = None
    model_id: Optional[str] = None


class ChatResponse(BaseModel):
    message: str
    mock: bool = False
