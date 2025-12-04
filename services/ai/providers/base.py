"""
Base provider interface
"""
from abc import ABC, abstractmethod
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


class BaseProvider(ABC):
    """Abstract base class for AI providers"""

    @abstractmethod
    async def complete(self, request: CompleteRequest) -> CompleteResponse:
        pass

    @abstractmethod
    async def review_file(self, request: ReviewFileRequest) -> ReviewFileResponse:
        pass

    @abstractmethod
    async def explain(self, request: ExplainRequest) -> ExplainResponse:
        pass

    @abstractmethod
    async def refactor(self, request: RefactorRequest) -> RefactorResponse:
        pass

    @abstractmethod
    async def generate_tests(self, request: GenerateTestsRequest) -> GenerateTestsResponse:
        pass

    @abstractmethod
    async def chat(self, request: ChatRequest) -> ChatResponse:
        pass
