@echo off
chcp 65001 >nul
if not exist backups mkdir backups
for /f "tokens=1,2 delims==" %%a in ('findstr /B "DATABASE_URL=" .env') do set DB_URL=%%b
set DB_URL=%DB_URL:"=%
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set dt=%%I
set TS=%dt:~0,8%_%dt:~8,6%
set OUT=backups\kidsconnect_%TS%.sql
echo Создание резервной копии PostgreSQL в %OUT%...
pg_dump "%DB_URL%" --clean --if-exists -f "%OUT%"
if %ERRORLEVEL% EQU 0 (echo OK: Бэкап сохранён в %OUT%) else (echo ERROR: Проверьте, что pg_dump добавлен в PATH и .env заполнен)
pause