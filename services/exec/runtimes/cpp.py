"""
C/C++ runtime executor
"""
import subprocess
import time
import platform
from pathlib import Path
from typing import Tuple


def run_c(code: str, stdin: str = None, timeout: int = 3) -> Tuple[str, str, int, int, bool]:
    """
    Compile and execute C code using gcc
    
    Returns: (stdout, stderr, runtime_ms, exit_code, timed_out)
    """
    from sandbox import Sandbox

    with Sandbox() as sandbox_dir:
        # Write code to temp file
        code_file = Sandbox.write_file(sandbox_dir, "temp.c", code)
        
        # Determine output executable name
        is_windows = platform.system() == "Windows"
        output_file = sandbox_dir / ("a.exe" if is_windows else "a.out")

        # Compile
        compile_start = time.time()
        try:
            compile_result = subprocess.run(
                ["gcc", str(code_file), "-o", str(output_file)],
                capture_output=True,
                timeout=timeout,
                cwd=sandbox_dir,
            )
            
            if compile_result.returncode != 0:
                compile_time = int((time.time() - compile_start) * 1000)
                return (
                    "",
                    f"Compilation failed:\n{compile_result.stderr.decode('utf-8', errors='replace')}",
                    compile_time,
                    compile_result.returncode,
                    False,
                )
        except subprocess.TimeoutExpired:
            return ("", "Compilation timed out", timeout * 1000, -1, True)
        except Exception as e:
            return ("", f"Compilation error: {str(e)}", 0, -1, False)

        # Execute
        start_time = time.time()
        try:
            result = subprocess.run(
                [str(output_file)],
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


def run_cpp(code: str, stdin: str = None, timeout: int = 3) -> Tuple[str, str, int, int, bool]:
    """
    Compile and execute C++ code using g++
    
    Returns: (stdout, stderr, runtime_ms, exit_code, timed_out)
    """
    from sandbox import Sandbox

    with Sandbox() as sandbox_dir:
        # Write code to temp file
        code_file = Sandbox.write_file(sandbox_dir, "temp.cpp", code)
        
        # Determine output executable name
        is_windows = platform.system() == "Windows"
        output_file = sandbox_dir / ("a.exe" if is_windows else "a.out")

        # Compile
        compile_start = time.time()
        try:
            compile_result = subprocess.run(
                ["g++", str(code_file), "-o", str(output_file)],
                capture_output=True,
                timeout=timeout,
                cwd=sandbox_dir,
            )
            
            if compile_result.returncode != 0:
                compile_time = int((time.time() - compile_start) * 1000)
                return (
                    "",
                    f"Compilation failed:\n{compile_result.stderr.decode('utf-8', errors='replace')}",
                    compile_time,
                    compile_result.returncode,
                    False,
                )
        except subprocess.TimeoutExpired:
            return ("", "Compilation timed out", timeout * 1000, -1, True)
        except Exception as e:
            return ("", f"Compilation error: {str(e)}", 0, -1, False)

        # Execute
        start_time = time.time()
        try:
            result = subprocess.run(
                [str(output_file)],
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
