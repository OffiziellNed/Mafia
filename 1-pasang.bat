@echo off
chcp 65001 >nul
title Mafia Kota Kecil - Pasang
cd /d "%~dp0"
echo === Memasang Mafia: Kota Kecil ===
where git >nul 2>nul
if errorlevel 1 (
  echo [!] Git belum terpasang. Download dan pasang dulu: https://git-scm.com/download/win
  start "" https://git-scm.com/download/win
  pause
  exit /b
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js belum terpasang. Download versi LTS lalu pasang: https://nodejs.org
  start "" https://nodejs.org
  pause
  exit /b
)
if not exist ".git" (
  echo Menyambungkan folder ini ke GitHub OffiziellNed/Mafia ...
  git init -b main
  git remote add origin https://github.com/OffiziellNed/Mafia.git
  git fetch origin main
  git reset origin/main
  git checkout origin/main -- .github
  git branch --set-upstream-to=origin/main main
)
git config user.name >nul 2>nul || git config user.name "OffiziellNed"
git config user.email >nul 2>nul || git config user.email "OffiziellNed@users.noreply.github.com"
echo Memasang paket (sekali saja, butuh internet, bisa beberapa menit) ...
if not exist ".github\workflows\build-exe.yml" git checkout origin/main -- .github
call npm install
echo.
echo Selesai! Klik dua kali 2-main.bat untuk main.
pause
