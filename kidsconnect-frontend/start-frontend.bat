@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>&1 || (
  echo [ERROR] Node.js not found in PATH.
  pause
  exit /b 1
)

if not exist "package.json" (
  echo [ERROR] package.json not found in %cd%
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] Installing frontend dependencies...
  call npm install || goto :fail
)

echo [2/2] Starting KidsConnect Frontend on http://localhost:3000 ...
call npm run dev || goto :fail
pause
exit /b 0

:fail
echo.
echo [ERROR] Frontend startup failed. See the error above.
pause
exit /b 1