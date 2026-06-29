@echo off
title SortForge Launcher
color 0F
cls

echo.
echo   ========================================
echo          SortForge Launcher
echo   ========================================
echo.

:: ---- Check Node.js ----
echo   Checking Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo   ERROR: Node.js is not installed!
    echo   Download from https://nodejs.org
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node --version') do set NODE_VER=%%v
echo   [OK] %NODE_VER%

:: ---- Check npm ----
echo   Checking npm...
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo   ERROR: npm is not installed!
    echo.
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('npm --version') do set NPM_VER=%%v
echo   [OK] npm %NPM_VER%
echo.

:: ---- Install dependencies ----
echo   Installing dependencies...
pushd "%~dp0packages\shared" && call npm install --silent 2>nul && popd
pushd "%~dp0apps\bridge" && call npm install --silent 2>nul && popd
pushd "%~dp0apps\web" && call npm install --silent 2>nul && popd
echo   [OK] Dependencies ready
echo.

:: ---- Kill old processes on our ports ----
echo   Cleaning up old processes...

for /f "usebackq tokens=5" %%p in (`netstat -aon 2^>nul ^| findstr ":43125" ^| findstr "LISTENING"`) do (
    taskkill /F /PID %%p >nul 2>&1
)
for /f "usebackq tokens=5" %%p in (`netstat -aon 2^>nul ^| findstr ":3000" ^| findstr "LISTENING"`) do (
    taskkill /F /PID %%p >nul 2>&1
)

echo   [OK] Clean
echo.

:: ---- Write temp launcher scripts ----
set "BRIDGE_BAT=%~dp0_sf_bridge_tmp.bat"
set "FRONT_BAT=%~dp0_sf_frontend_tmp.bat"

(
    echo @echo off
    echo title SortForge Bridge [port 43125]
    echo color 0B
    echo cd /d "%~dp0apps\bridge"
    echo call npm run dev
    echo.
    echo Bridge stopped. Press any key to close...
    echo pause ^>nul
) > "%BRIDGE_BAT%"

(
    echo @echo off
    echo title SortForge Frontend [port 3000]
    echo color 0E
    echo cd /d "%~dp0apps\web"
    echo call npm run dev
    echo.
    echo Frontend stopped. Press any key to close...
    echo pause ^>nul
) > "%FRONT_BAT%"

:: ---- Start servers ----
echo   Starting Bridge (port 43125)...
start "" "%BRIDGE_BAT%"
timeout /t 4 /nobreak >nul

echo   Starting Frontend (port 3000)...
start "" "%FRONT_BAT%"
timeout /t 6 /nobreak >nul

:: ---- Cleanup temp scripts ----
del "%BRIDGE_BAT%" >nul 2>&1
del "%FRONT_BAT%" >nul 2>&1

:: ---- Open browser ----
echo   Opening browser...
start http://localhost:3000

echo.
echo   ==========================================
echo    SortForge is running!
echo    Bridge   : http://localhost:43125
echo    Frontend : http://localhost:3000
echo   ==========================================
echo.
echo   Press any key to close this window...
pause >nul
