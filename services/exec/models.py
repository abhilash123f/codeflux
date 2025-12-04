"""
Pydantic models for code execution service
"""
from typing import Optional
from pydantic import BaseModel


class RunRequest(BaseModel):
    language: str  # "js", "python", "cpp", "c", "java", "go", "rust"
    code: str
    stdin: Optional[str] = None


class RunResponse(BaseModel):
    stdout: str
    stderr: str
    runtime_ms: int
    exit_code: int
    error: Optional[str] = None
    timed_out: bool = False
