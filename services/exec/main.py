"""
CodeFlux Code Execution Service - FastAPI backend for running code safely
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import RunRequest, RunResponse
from runtimes.javascript import run_javascript
from runtimes.python import run_python
from runtimes.cpp import run_c, run_cpp
from runtimes.java import run_java
from runtimes.go import run_go

app = FastAPI(title="CodeFlux Execution Service", version="1.0.0")

# CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Maximum code size: 200 KB
MAX_CODE_SIZE = 200 * 1024

# Timeout for execution: 3 seconds
EXECUTION_TIMEOUT = 3


@app.get("/")
async def root():
    return {"service": "CodeFlux Execution Service", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.post("/run", response_model=RunResponse)
async def run_code(request: RunRequest):
    """
    Execute code in a sandboxed environment
    
    Supported languages: js, python, c, cpp, java, go
    """
    # Validate code size
    code_size = len(request.code.encode("utf-8"))
    if code_size > MAX_CODE_SIZE:
        raise HTTPException(
            status_code=400,
            detail=f"Code size ({code_size} bytes) exceeds maximum allowed size ({MAX_CODE_SIZE} bytes)",
        )

    # Validate language
    language = request.language.lower()
    supported_languages = ["js", "javascript", "python", "py", "c", "cpp", "c++", "java", "go"]
    
    if language not in supported_languages:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported language: {language}. Supported: {', '.join(supported_languages)}",
        )

    # Normalize language names
    if language in ["javascript", "js"]:
        language = "js"
    elif language in ["python", "py"]:
        language = "python"
    elif language in ["cpp", "c++"]:
        language = "cpp"

    try:
        # Execute code based on language
        if language == "js":
            stdout, stderr, runtime_ms, exit_code, timed_out = run_javascript(
                request.code, request.stdin, EXECUTION_TIMEOUT
            )
        elif language == "python":
            stdout, stderr, runtime_ms, exit_code, timed_out = run_python(
                request.code, request.stdin, EXECUTION_TIMEOUT
            )
        elif language == "c":
            stdout, stderr, runtime_ms, exit_code, timed_out = run_c(
                request.code, request.stdin, EXECUTION_TIMEOUT
            )
        elif language == "cpp":
            stdout, stderr, runtime_ms, exit_code, timed_out = run_cpp(
                request.code, request.stdin, EXECUTION_TIMEOUT
            )
        elif language == "java":
            stdout, stderr, runtime_ms, exit_code, timed_out = run_java(
                request.code, request.stdin, EXECUTION_TIMEOUT
            )
        elif language == "go":
            stdout, stderr, runtime_ms, exit_code, timed_out = run_go(
                request.code, request.stdin, EXECUTION_TIMEOUT
            )
        else:
            raise HTTPException(status_code=400, detail=f"Language handler not implemented: {language}")

        return RunResponse(
            stdout=stdout,
            stderr=stderr,
            runtime_ms=runtime_ms,
            exit_code=exit_code,
            timed_out=timed_out,
            error=None if exit_code == 0 and not timed_out else stderr or "Execution failed",
        )

    except Exception as e:
        return RunResponse(
            stdout="",
            stderr=str(e),
            runtime_ms=0,
            exit_code=-1,
            timed_out=False,
            error=f"Internal error: {str(e)}",
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8500)
