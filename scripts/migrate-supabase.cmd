@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0migrate-supabase.ps1"
if errorlevel 1 (
  echo.
  echo La migracion termino con un error. Revisa el mensaje anterior.
  pause
  exit /b 1
)
echo.
echo Migracion y configuracion finalizadas.
pause
