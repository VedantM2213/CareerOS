@echo off
echo ============================================
echo   Career Intelligence System - Setup
echo ============================================
echo.

REM Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found. Install from https://python.org
    pause
    exit /b 1
)
echo [OK] Python found

REM Check Node
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found. Install from https://nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js found

echo.
echo --- Setting up Backend ---
cd backend

REM Create virtual environment if it doesn't exist
if not exist ".venv" (
    echo Creating virtual environment...
    python -m venv .venv
)

echo Activating virtual environment...
call .venv\Scripts\activate.bat

echo Installing Python dependencies...
python -m pip install --upgrade pip
pip install -r ..\requirements.txt

echo.
echo --- Setting up Frontend ---
cd ..\frontend
echo Installing Node dependencies...
npm install

echo.
echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo To start the app, open TWO terminals:
echo.
echo   Terminal 1 (Backend):
echo     cd backend
echo     .venv\Scripts\activate
echo     uvicorn app.main:app --reload --port 8000
echo.
echo   Terminal 2 (Frontend):
echo     cd frontend
echo     npm run dev
echo.
echo Then open: http://localhost:3000
echo API docs:  http://localhost:8000/docs
echo.
echo To use real AI (optional):
echo   Edit backend\.env and add your API key:
echo   ANTHROPIC_API_KEY=sk-ant-your-key-here
echo.
pause
