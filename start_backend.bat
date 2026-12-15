@echo off
echo Starting Career Agent Backend...
cd /d "%~dp0backend"

if not exist ".venv\Scripts\activate.bat" (
    echo [ERROR] Virtual environment not found. Run setup.bat first.
    pause
    exit /b 1
)

call .venv\Scripts\activate.bat
uvicorn app.main:app --reload --port 8000
