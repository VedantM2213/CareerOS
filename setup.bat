@echo off
REM One-time setup: installs backend and frontend libraries.
cd backend
python -m venv .venv
call .venv\Scripts\activate.bat
pip install -r ..\requirements.txt
if not exist .env copy .env.example .env
cd ..\frontend
call npm install
cd ..
echo.
echo Setup done. Put your Groq key in backend\.env, then run start_backend.bat and start_frontend.bat
