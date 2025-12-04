"""
Java runtime executor
"""
import subprocess
import time
import re
from pathlib import Path
from typing import Tuple


def run_java(code: str, stdin: str = None, timeout: int = 3) -> Tuple[str, str, int, int, bool]:
    """
    Compile and execute Java code
    
    Returns: (stdout, stderr, runtime_ms, exit_code, timed_out)
    """
    from sandbox import Sandbox

    with Sandbox() as sandbox_dir:
        # Extract class name from code
        class_match = re.search(r'public\s+class\s+(\w+)', code)
        if not class_match:
            return (
                "",
                "Error: Could not find public class declaration. Java code must have a public class.",
                0,
                -1,
                False,
            )
        
        class_name = class_match.group(1)
        
        # Write code to file with class name
        code_file = Sandbox.write_file(sandbox_dir, f"{class_name}.java", code)

        # Compile
        compile_start = time.time()
        try:
            compile_result = subprocess.run(
                ["javac", str(code_file)],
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
                ["java", class_name],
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
