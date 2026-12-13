@echo off
if not exist backups mkdir backups
for /f "tokens=1-3 delims=/ " %%a in ("10/12/2026") do set d=%%c-%%a-%%b
set t=1724
set t=%t: =0%
pg_dump "%DATABASE_URL%" -F c -f "backups\show_your_skill_%d%_%t%.dump"
