@echo off
echo Starting Career Agent Frontend...
cd /d "%~dp0frontend"

if not exist "node_modules" (
    echo [ERROR] node_modules not found. Run setup.bat first.
    pause
    exit /b 1
)

npm run dev
