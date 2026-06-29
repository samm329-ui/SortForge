@echo off
echo.
echo  Stopping SortForge servers...

:: Kill processes on bridge port
for /f "tokens=5" %%p in ('netstat -aon ^| findstr :43125 ^| findstr LISTENING 2^>nul') do (
    echo  Killing bridge (PID %%p)
    taskkill /F /PID %%p >nul 2>&1
)

:: Kill processes on frontend port
for /f "tokens=5" %%p in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING 2^>nul') do (
    echo  Killing frontend (PID %%p)
    taskkill /F /PID %%p >nul 2>&1
)

:: Kill the named windows
taskkill /FI "WindowTitle eq SortForge Bridge*" /F >nul 2>&1
taskkill /FI "WindowTitle eq SortForge Frontend*" /F >nul 2>&1

echo.
echo  SortForge stopped.
echo.
pause
