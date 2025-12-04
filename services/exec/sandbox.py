"""
Sandbox utilities for safe code execution
"""
import os
import tempfile
import shutil
from pathlib import Path
from typing import Tuple


class Sandbox:
    """Creates isolated temporary directories for code execution"""

    def __init__(self):
        self.temp_dir = None

    def __enter__(self) -> Path:
        """Create a temporary directory"""
        self.temp_dir = tempfile.mkdtemp(prefix="codeflux_exec_")
        return Path(self.temp_dir)

    def __exit__(self, exc_type, exc_val, exc_tb):
        """Clean up temporary directory"""
        if self.temp_dir and os.path.exists(self.temp_dir):
            try:
                shutil.rmtree(self.temp_dir)
            except Exception as e:
                print(f"Warning: Failed to clean up {self.temp_dir}: {e}")

    @staticmethod
    def write_file(directory: Path, filename: str, content: str) -> Path:
        """Write content to a file in the sandbox"""
        file_path = directory / filename
        file_path.write_text(content, encoding="utf-8")
        return file_path
