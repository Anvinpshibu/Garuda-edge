@echo off
setlocal EnableDelayedExpansion
title GARUDA EDGE — Startup
color 0E

echo.
echo  ============================================================
echo   GARUDA EDGE — Unified Platform Startup (Nginx Appliance)
echo  ============================================================
echo.

cd /d "%~dp0"

where node >nul 2>&1
if errorlevel 1 (
  color 0C
  echo  [ERROR] Node.js not found. Install Node.js 18+ and retry.
  pause
  exit /b 1
)

if not exist "node_modules" call npm install
if not exist "backend\node_modules" call npm install --prefix backend
if not exist "user_interface\node_modules" call npm install --prefix user_interface

echo.
echo  Syncing environment (config/edge.env)...
call node scripts\validate.js
echo.

for /f "tokens=*" %%i in ('node -e "const c=require('./scripts/lib/loadConfig');const r=c.resolveConfig();console.log(r.applianceUrl+'|'+r.lanIp)"') do (
  for /f "tokens=1,2 delims=|" %%a in ("%%i") do (
    set APPLIANCE_URL=%%a
    set LAN_IP=%%a
  )
)

echo  Appliance URL : !APPLIANCE_URL!
echo  Monitoring    : !APPLIANCE_URL!/dashboard/security/monitoring
echo  Routes        : /api  /ws  /streams  /inference
echo.

echo  Launching internal services...
start "GARUDA EDGE — Backend" cmd /k "color 1F && cd /d "%~dp0backend" && npm run dev"
timeout /t 5 /nobreak >nul
start "GARUDA EDGE — Inference" cmd /k "color 5F && cd /d "%~dp0core" && python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
timeout /t 4 /nobreak >nul
start "GARUDA EDGE — Frontend" cmd /k "color 2F && cd /d "%~dp0user_interface" && npm run dev"
timeout /t 6 /nobreak >nul

echo  Starting Nginx reverse proxy on port 80...
start "GARUDA EDGE — Nginx" cmd /k "color E0 && cd /d "%~dp0" && node scripts\nginx-start.js && pause"

echo.
color 0A
echo  ============================================================
echo   GARUDA EDGE is starting — access via:
echo   !APPLIANCE_URL!
echo  ============================================================
echo   Stop: stop-garuda-edge.bat
echo  ============================================================
echo.
color 0E
pause
