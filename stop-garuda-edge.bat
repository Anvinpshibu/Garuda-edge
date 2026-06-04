@echo off
setlocal EnableDelayedExpansion
title GARUDA EDGE — Shutdown
color 0C

echo.
echo  ============================================================
echo   GARUDA EDGE — Shutting Down Platform
echo  ============================================================
echo.

cd /d "%~dp0"

if exist "scripts\stop.js" (
  call node scripts\stop.js
)

echo  Stopping Nginx...
call node -e "require('./scripts/lib/nginx').stopNginx()" 2>nul

echo.
echo  Terminating service terminal windows...

taskkill /FI "WINDOWTITLE eq GARUDA EDGE — Backend API*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq GARUDA EDGE — AI Inference*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq GARUDA EDGE — Frontend UI*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq GARUDA Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq GARUDA Inference*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq GARUDA Frontend*" /F >nul 2>&1

echo  Stopping FFmpeg stream processes...
taskkill /IM ffmpeg.exe /F >nul 2>&1

echo  Releasing platform ports (5000, 5173, 8000)...
for %%P in (5000 5173 8000) do (
  for /f "tokens=5" %%a in ('netstat -ano ^| findstr :%%P ^| findstr LISTENING') do (
    taskkill /PID %%a /F >nul 2>&1
  )
)

color 0A
echo.
echo  GARUDA EDGE shutdown complete.
echo.
pause
