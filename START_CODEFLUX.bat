@echo off
echo ========================================
echo   CodeFlux AI-Powered Web IDE
echo ========================================
echo.
echo Starting all services...
echo.

REM Start AI Service (Port 8000)
echo [1/4] Starting AI Service (Port 8000)...
start "CodeFlux AI Service" cmd /k "cd services\ai && python main.py"
timeout /t 2 /nobreak >nul

REM Start Execution Service (Port 8500)
echo [2/4] Starting Execution Service (Port 8500)...
start "CodeFlux Execution Service" cmd /k "cd services\exec && python main.py"
timeout /t 2 /nobreak >nul

REM Start Preview Service (Port 8501)
echo [3/4] Starting Preview Service (Port 8501)...
start "CodeFlux Preview Service" cmd /k "cd services\preview && python main.py"
timeout /t 2 /nobreak >nul

REM Start Next.js Frontend (Port 3000)
echo [4/4] Starting Next.js Frontend (Port 3000)...
start "CodeFlux Frontend" cmd /k "cd apps\web && npm run dev"

echo.
echo ========================================
echo   All Services Started!
echo ========================================
echo.
echo Services running:
echo   - AI Service:        http://localhost:8000
echo   - Execution Service: http://localhost:8500
echo   - Preview Service:   http://localhost:8501
echo   - Frontend:          http://localhost:3000
echo.
echo Open your browser: http://localhost:3000
echo.
echo Press any key to exit (services will continue running)...
pause >nul
