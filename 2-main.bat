@echo off
chcp 65001 >nul
title Mafia Kota Kecil
cd /d "%~dp0"
if not exist "node_modules" (
  echo Jalankan 1-pasang.bat dulu.
  pause
  exit /b
)
if not exist "node_modules\electron\path.txt" (
  echo Menyelesaikan pemasangan Electron - sekali saja, butuh internet, tunggu sampai selesai ...
  node node_modules\electron\install.js
)
if not exist "node_modules\electron\path.txt" (
  echo [!] Electron gagal terpasang. Cek koneksi internet lalu klik 2-main.bat lagi.
  pause
  exit /b
)
echo Membuka game... Jendela ini biarkan terbuka selama main.
call npm start
if errorlevel 1 pause
