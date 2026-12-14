@echo off
setlocal
set "PROJECT_ROOT=%~dp0"
set "PYTHON_EXE=%PROJECT_ROOT%Backend\.venv\Scripts\python.exe"

if not exist "%PYTHON_EXE%" (
  echo Backend Python environment is missing.
  echo Open a terminal in Backend and run: python -m venv .venv ^&^& .venv\Scripts\python.exe -m pip install -r requirements.txt
  pause
  exit /b 1
)
if not exist "%PROJECT_ROOT%Frontend\node_modules\vite\bin\vite.js" (
  echo Frontend packages are missing.
  echo Open a terminal in Frontend and run: npm install
  pause
  exit /b 1
)

start "Movzen API" /D "%PROJECT_ROOT%Backend" "%PYTHON_EXE%" manage.py runserver 127.0.0.1:8000
start "Movzen Website" /D "%PROJECT_ROOT%Frontend" cmd.exe /k "npm run dev -- --host 127.0.0.1 --force --bypass-lock"
echo Movzen is starting. Use the Local URL printed in the Movzen Website window.
endlocal
