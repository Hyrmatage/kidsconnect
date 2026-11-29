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
  echo [1/4] Installing backend dependencies...
  call npm install || goto :fail
)

echo [2/4] Generating Prisma Client...
call npx prisma generate || goto :fail

echo [3/4] Syncing PostgreSQL schema...
call npx prisma db push || goto :fail

if not exist ".seeded" (
  echo [3.5/4] Seeding database...
  call npm run db:seed || goto :fail
  echo ok > ".seeded"
)

echo [4/4] Starting KidsConnect Backend on http://localhost:4000 ...
call npm run dev || goto :fail
pause
exit /b 0

:fail
echo.
echo [ERROR] Backend startup failed. See the error above.
pause
exit /b 1