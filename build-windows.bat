@echo off
echo Building Autonomous Chess Bot for Windows 11...
echo.

echo Step 1: Installing dependencies...
call npm install
if errorlevel 1 goto error

echo.
echo Step 2: Building React application...
call npm run build
if errorlevel 1 goto error

echo.
echo Step 3: Creating Windows installer...
call npm run build:win
if errorlevel 1 goto error

echo.
echo ============================================
echo Build completed successfully!
echo.
echo Installer location: dist\Autonomous Chess Bot Setup.exe
echo Portable version: dist\Autonomous Chess Bot.exe
echo ============================================
goto end

:error
echo.
echo ============================================
echo Build failed! Please check the error messages above.
echo ============================================
exit /b 1

:end
