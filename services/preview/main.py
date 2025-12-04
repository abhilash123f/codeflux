"""
CodeFlux Live Preview Service - Serves project files for live preview
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import os

app = FastAPI(title="CodeFlux Preview Service", version="1.0.0")

# CORS for iframe embedding
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for preview
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Base directory for projects
PROJECTS_BASE_DIR = Path(__file__).parent.parent.parent / "data" / "projects"


@app.get("/")
async def root():
    return {"service": "CodeFlux Preview Service", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


@app.get("/projects/{project_id}/{file_path:path}")
async def serve_project_file(project_id: str, file_path: str):
    """
    Serve a specific file from a project directory
    """
    # Construct full path
    project_dir = PROJECTS_BASE_DIR / project_id
    
    # Security: Ensure project directory exists
    if not project_dir.exists() or not project_dir.is_dir():
        raise HTTPException(status_code=404, detail="Project not found")
    
    # If no file path specified, serve index.html
    if not file_path or file_path == "/":
        file_path = "index.html"
    
    full_path = project_dir / file_path
    
    # Security: Prevent directory traversal
    try:
        full_path = full_path.resolve()
        project_dir = project_dir.resolve()
        if not str(full_path).startswith(str(project_dir)):
            raise HTTPException(status_code=403, detail="Access denied")
    except Exception:
        raise HTTPException(status_code=403, detail="Invalid path")
    
    # Check if file exists
    if not full_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    # Check if it's a file (not directory)
    if not full_path.is_file():
        # If it's a directory, try to serve index.html from it
        index_file = full_path / "index.html"
        if index_file.exists() and index_file.is_file():
            return FileResponse(
                index_file,
                media_type="text/html",
                headers={"Cache-Control": "no-cache, no-store, must-revalidate"},
            )
        raise HTTPException(status_code=404, detail="Not a file")
    
    # Determine media type based on extension
    media_types = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "application/javascript",
        ".json": "application/json",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".gif": "image/gif",
        ".svg": "image/svg+xml",
        ".ico": "image/x-icon",
        ".woff": "font/woff",
        ".woff2": "font/woff2",
        ".ttf": "font/ttf",
        ".eot": "application/vnd.ms-fontobject",
    }
    
    file_ext = full_path.suffix.lower()
    media_type = media_types.get(file_ext, "application/octet-stream")
    
    # Serve file with no-cache headers
    return FileResponse(
        full_path,
        media_type=media_type,
        headers={"Cache-Control": "no-cache, no-store, must-revalidate"},
    )


@app.get("/projects/{project_id}")
async def serve_project_index(project_id: str):
    """
    Serve the index.html of a project
    """
    return await serve_project_file(project_id, "index.html")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8501)
