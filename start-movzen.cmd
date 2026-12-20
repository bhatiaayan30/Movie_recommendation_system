@echo off
setlocal
set "PROJECT_ROOT=%~dp0"
set "PYTHON_LAUNCHER=py.exe"

where %PYTHON_LAUNCHER% >nul 2>nul
if errorlevel 1 (
  echo Python Launcher is missing.
  echo Install Python 3.15 and enable the Python Launcher, then try again.
  pause
  exit /b 1
)
if not exist "%PROJECT_ROOT%Frontend\node_modules\vite\bin\vite.js" (
  echo Frontend packages are missing.
  echo Open a terminal in Frontend and run: npm install
  pause
  exit /b 1
)

start "Movzen API" /D "%PROJECT_ROOT%Backend" %PYTHON_LAUNCHER% -3.15 manage.py runserver 127.0.0.1:8000
start "Movzen Website" /D "%PROJECT_ROOT%Frontend" cmd.exe /k "npm.cmd run dev -- --host 127.0.0.1"
echo Movzen is starting. Use the Local URL printed in the Movzen Website window.
endlocal
