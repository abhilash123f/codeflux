"""
Go runtime executor
"""
import subprocess
import time
from pathlib import Path
from typing import Tuple


def run_go(code: str, stdin: str = None, timeout: int = 3) -> Tuple[str, str, int, int, bool]:
    """
    Execute Go code using go run
    
    Returns: (stdout, stderr, runtime_ms, exit_code, timed_out)
    """
    from sandbox import Sandbox

    with Sandbox() as sandbox_dir:
        # Write code to temp file
        code_file = Sandbox.write_file(sandbox_dir, "temp.go", code)

        # Execute with go run
        start_time = time.time()
        try:
            result = subprocess.run(
                ["go", "run", str(code_file)],
                input=stdin.encode() if stdin else None,
                capture_output=True,
                timeout=timeout,
                cwd=sandbox_dir,
            )
            runtime_ms = int((time.time() - start_time) * 1000)
            
            return (
                result.stdout.decode("utf-8", errors="replace"),
                result.stderr.decode("utf-8", errors="replace"),
                runtime_ms,
                result.returncode,
                False,
            )
        except subprocess.TimeoutExpired:
            runtime_ms = int((time.time() - start_time) * 1000)
            return (
                "",
                f"Execution timed out after {timeout} seconds",
                runtime_ms,
                -1,
                True,
            )
        except Exception as e:
            runtime_ms = int((time.time() - start_time) * 1000)
            return (
                "",
                f"Execution error: {str(e)}",
                runtime_ms,
                -1,
                False,
            )
