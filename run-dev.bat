@echo off
setlocal

REM Always run from this script's directory.
cd /d "%~dp0"

echo [1/3] Node/NPM version check...
node -v
call npm.cmd -v
if errorlevel 1 (
  echo.
  echo Node.js or npm is not available.
  pause
  exit /b 1
)

echo.
if not exist "node_modules" (
  echo [2/3] Installing dependencies...
  call npm.cmd install
  if errorlevel 1 (
    echo.
    echo npm install failed.
    pause
    exit /b 1
  )
) else (
  echo [2/3] node_modules already exists. Skipping install.
)

echo.
echo [3/3] Starting dev server...
call npm.cmd run dev

start http://localhost:5173

endlocal


