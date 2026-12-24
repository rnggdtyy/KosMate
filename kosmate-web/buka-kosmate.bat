@echo off
title KosMate - Local Server
cd /d "%~dp0"

echo ==================================================
echo   KosMate - Menjalankan Server Lokal (Port 8000)
echo ==================================================
echo.
echo Alamat: http://localhost:8000
echo Biarkan jendela ini tetap terbuka selama memakai KosMate.
echo Tekan Ctrl+C atau tutup jendela ini untuk berhenti.
echo.

where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8000
  python -m http.server 8000
  goto :end
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8000
  py -3 -m http.server 8000
  goto :end
)

echo [ERROR] Python belum ditemukan di komputer ini.
echo Install Python dari https://www.python.org atau pakai VS Code Live Server.
pause

:end
