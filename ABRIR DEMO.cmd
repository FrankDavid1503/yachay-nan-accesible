@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Se requiere Node.js. Instalalo desde https://nodejs.org/ y vuelve a abrir este archivo.
  pause
  exit /b 1
)
node demo.mjs --open
if errorlevel 1 pause
