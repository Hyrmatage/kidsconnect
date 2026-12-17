@echo off
chcp 65001 >nul
if "%~1"=="" (
  echo Использование: restore-db.bat backups\имя_файла.sql
  dir /b backups\*.sql 2>nul
  pause
  exit /b 1
)
for /f "tokens=1,2 delims==" %%a in ('findstr /B "DATABASE_URL=" .env') do set DB_URL=%%b
set DB_URL=%DB_URL:"=%
echo Восстановление PostgreSQL из %~1...
psql "%DB_URL%" -f "%~1"
if %ERRORLEVEL% EQU 0 (echo OK: База данных успешно восстановлена) else (echo ERROR: Ошибка восстановления БД)
pause