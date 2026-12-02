@echo off
chcp 65001 >nul
title Mafia Kota Kecil
cd /d "%~dp0"
if not exist "node_modules" (
  echo Jalankan 1-pasang.bat dulu.
  pause
  exit /b
)
call npm start
