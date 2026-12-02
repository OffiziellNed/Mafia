@echo off
chcp 65001 >nul
title Mafia Kota Kecil - Bikin installer
cd /d "%~dp0"
if not exist "node_modules" (
  echo Jalankan 1-pasang.bat dulu.
  pause
  exit /b
)
echo Membuat installer .exe (beberapa menit) ...
call npm run build:win
if errorlevel 1 (
  echo [!] Gagal membuat installer.
  pause
  exit /b
)
echo Selesai. Installer ada di folder dist.
start "" "%~dp0dist"
pause
