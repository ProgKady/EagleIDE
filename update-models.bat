@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-models.ps1"
echo.
echo Done. Refresh the browser with Ctrl+F5.
pause
