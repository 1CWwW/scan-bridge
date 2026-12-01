@echo off
setlocal
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. See README.txt or docs/receiver.md for the Python alternative.
  pause
  exit /b 1
)
set "SCAN_BRIDGE_OPEN_BROWSER=1"
if exist "%~dp0receiver\index.html" (
  node "%~dp0desktop-server.cjs"
) else (
  node "%~dp0desktop-server.cjs" "%~dp0..\dist"
)
if errorlevel 1 pause
