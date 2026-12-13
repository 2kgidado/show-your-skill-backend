@echo off
setlocal
cd /d "%~dp0.."
for /f "tokens=1,* delims==" %%A in ('findstr /b /v "#" .env 2^>nul') do if "%%A"=="DATABASE_URL" set "DB_URL=%%~B"
if "%DB_URL%"=="" (echo ERROR: DATABASE_URL not found in .env & exit /b 1)
set "PGDUMP=pg_dump"
if exist "C:\Program Files\PostgreSQL\16\bin\pg_dump.exe" set "PGDUMP=C:\Program Files\PostgreSQL\16\bin\pg_dump.exe"
if exist "C:\Program Files\PostgreSQL\14\bin\pg_dump.exe" set "PGDUMP=C:\Program Files\PostgreSQL\14\bin\pg_dump.exe"
for /f "tokens=2 delims==." %%I in ('wmic os get localdatetime /value') do set "DT=%%I"
set "OUT=backups\sys_backup_%DT:~0,8%_%DT:~8,6%.sql"
"%PGDUMP%" "%DB_URL%" -F p -f "%OUT%"
if errorlevel 1 (echo BACKUP_FAILED & exit /b 1)
echo BACKUP_SUCCESS: %OUT%
