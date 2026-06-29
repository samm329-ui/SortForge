@echo off
title SortForge Launcher
color 0F
cls

echo.
echo   ========================================
echo          SortForge Launcher
echo   ========================================
echo.

:: ============================================
:: STEP 1: Check and auto-install Node.js
:: ============================================
echo   [1/5] Checking Node.js...

where node >nul 2>&1
if %errorlevel% equ 0 goto :node_found

echo.
echo   -----------------------------------------
echo   Node.js is NOT installed on your system.
echo   This is required to run SortForge.
echo.
echo   Attempting automatic installation...
echo   A download window may appear. Please
echo   click Install if prompted.
echo   -----------------------------------------
echo.

set "NODE_INSTALLER=%TEMP%\node-install.msi"

echo   Downloading Node.js LTS...
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://nodejs.org/dist/v22.16.0/node-v22.16.0-x64.msi' -OutFile '%NODE_INSTALLER%'"

if not exist "%NODE_INSTALLER%" goto :node_download_failed

echo   Installing Node.js (this may take a minute)...
msiexec /i "%NODE_INSTALLER%" /qn /norestart
if %errorlevel% neq 0 (
    echo   Automatic install failed. Trying with admin rights...
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process msiexec.exe -ArgumentList '/i %NODE_INSTALLER% /qn /norestart' -Verb RunAs -Wait"
)

del "%NODE_INSTALLER%" >nul 2>&1
set "PATH=%ProgramFiles%\nodejs;%APPDATA%\npm;%PATH%"

where node >nul 2>&1
if %errorlevel% neq 0 goto :node_verify_failed

echo   [OK] Node.js installed successfully!
goto :node_done

:node_found
for /f "tokens=*" %%v in ('node --version 2^>nul') do set NODE_VER=%%v
echo   [OK] Node.js %NODE_VER%
goto :node_done

:node_download_failed
echo.
echo   ERROR: Download failed.
echo   Please install Node.js manually from https://nodejs.org
echo   Then run this script again.
echo.
pause
exit /b 1

:node_verify_failed
echo.
echo   ERROR: Node.js installation could not be verified.
echo   Please install Node.js manually from https://nodejs.org
echo   Then run this script again.
echo.
pause
exit /b 1

:node_done
echo.

:: ============================================
:: STEP 2: Check npm
:: ============================================
echo   [2/5] Checking npm...

where npm >nul 2>&1
if %errorlevel% neq 0 goto :npm_missing

for /f "tokens=*" %%v in ('call npm --version 2^>nul') do set NPM_VER=%%v
echo   [OK] npm %NPM_VER%
echo.
goto :npm_done

:npm_missing
echo.
echo   ERROR: npm is not installed!
echo   This usually means Node.js was not installed correctly.
echo   Please reinstall Node.js from https://nodejs.org
echo.
pause
exit /b 1

:npm_done

:: ============================================
:: STEP 3: Verify project structure
:: ============================================
echo   [3/5] Checking project files...

if not exist "%~dp0apps\bridge\package.json" goto :files_missing
if not exist "%~dp0apps\web\package.json" goto :files_missing
if not exist "%~dp0packages\shared\package.json" goto :files_missing
echo   [OK] All project files found
echo.
goto :files_done

:files_missing
echo.
echo   ERROR: Project files are missing!
echo   Make sure you have extracted the full SortForge folder.
echo.
pause
exit /b 1

:files_done

:: ============================================
:: STEP 4: Install dependencies
:: ============================================
echo   [4/5] Installing dependencies (this may take a minute on first run)...
echo.

echo   Installing shared types...
pushd "%~dp0packages\shared"
call npm install --silent 2>nul
popd

echo   Installing bridge server...
pushd "%~dp0apps\bridge"
call npm install --silent 2>nul
popd

echo   Installing frontend...
pushd "%~dp0apps\web"
call npm install --silent 2>nul
popd

echo   [OK] Dependencies ready
echo.

:: ============================================
:: STEP 5: Kill old processes and start servers
:: ============================================
echo   [5/5] Starting SortForge...
echo.

:: Kill old processes on our ports
for /f "usebackq tokens=5" %%p in (`netstat -aon 2^>nul ^| findstr ":43125" ^| findstr "LISTENING"`) do (
    taskkill /F /PID %%p >nul 2>&1
)
for /f "usebackq tokens=5" %%p in (`netstat -aon 2^>nul ^| findstr ":3000" ^| findstr "LISTENING"`) do (
    taskkill /F /PID %%p >nul 2>&1
)

:: Write temp launcher scripts
set "BRIDGE_BAT=%~dp0_sf_bridge_tmp.bat"
set "FRONT_BAT=%~dp0_sf_frontend_tmp.bat"

echo @echo off > "%BRIDGE_BAT%"
echo title SortForge Bridge [port 43125] >> "%BRIDGE_BAT%"
echo color 0B >> "%BRIDGE_BAT%"
echo cd /d "%~dp0apps\bridge" >> "%BRIDGE_BAT%"
echo call npm run dev >> "%BRIDGE_BAT%"
echo. >> "%BRIDGE_BAT%"
echo Bridge stopped. Press any key to close... >> "%BRIDGE_BAT%"
echo pause ^>nul >> "%BRIDGE_BAT%"

echo @echo off > "%FRONT_BAT%"
echo title SortForge Frontend [port 3000] >> "%FRONT_BAT%"
echo color 0E >> "%FRONT_BAT%"
echo cd /d "%~dp0apps\web" >> "%FRONT_BAT%"
echo call npm run dev >> "%FRONT_BAT%"
echo. >> "%FRONT_BAT%"
echo Frontend stopped. Press any key to close... >> "%FRONT_BAT%"
echo pause ^>nul >> "%FRONT_BAT%"

:: Start servers
echo   Starting Bridge (port 43125)...
start "" "%BRIDGE_BAT%"
timeout /t 4 /nobreak >nul

echo   Starting Frontend (port 3000)...
start "" "%FRONT_BAT%"
timeout /t 6 /nobreak >nul

:: Open browser
echo   Opening browser...
start http://localhost:3000

echo.
echo   ==========================================
echo    SortForge is running!
echo    Bridge   : http://localhost:43125
echo    Frontend : http://localhost:3000
echo   ==========================================
echo.
echo   To stop SortForge, run: stop.bat
echo.
echo   Press any key to close this window...
pause >nul
