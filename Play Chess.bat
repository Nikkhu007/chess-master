@echo off
title ChessMaster
cd /d "%~dp0"

:: Check if already running
curl -s -o nul http://localhost:5173 2>nul
if %errorlevel% == 0 (
    start "" "http://localhost:5173"
    exit
)

:: Start dev server and open browser after 2 seconds
start /b cmd /c "timeout /t 2 >nul && start "" http://localhost:5173"
npm run dev
