"""
Simple startup script for CodeFlux AI Service
Run this if uvicorn command doesn't work directly
"""
import uvicorn

if __name__ == "__main__":
    print("Starting CodeFlux AI Service...")
    print("Service will be available at: http://localhost:8000")
    print("Press CTRL+C to stop")
    print("-" * 50)
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
