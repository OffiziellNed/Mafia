@echo off
chcp 65001 >nul
title Mafia Kota Kecil - Kirim update
cd /d "%~dp0"
git add -A
git diff --cached --quiet
if not errorlevel 1 (
  echo Tidak ada perubahan untuk dikirim.
  git pull --rebase origin main
  pause
  exit /b
)
set "MSG="
set /p MSG=Catatan update (Enter untuk lewati): 
if "%MSG%"=="" set "MSG=Update %date% %time%"
git commit -m "%MSG%"
git pull --rebase origin main
git push origin main
if errorlevel 1 (
  echo [!] Gagal mengirim. Cek koneksi internet atau login GitHub.
  pause
  exit /b
)
echo.
echo Terkirim ke GitHub.
echo - Versi web: https://mafia-kota-kecil.vercel.app (update sekitar 30 detik)
echo - Installer .exe dibuat otomatis: https://github.com/OffiziellNed/Mafia/actions
pause
