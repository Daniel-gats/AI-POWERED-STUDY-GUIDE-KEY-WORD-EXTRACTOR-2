@echo off
echo ================================================
echo   AI Study Guide - Push to GitHub
echo ================================================
echo.

REM Check if git is installed
git --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Git is not installed or not in PATH
    echo Please install Git from: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo Git is installed!
echo.

REM Initialize git repo if not already
if not exist ".git" (
    echo Initializing Git repository...
    git init
    echo.
)

REM Add all files
echo Adding all files...
git add .
echo.

REM Commit
echo Creating commit...
git commit -m "Initial commit: AI Study Guide - Web App + Chrome Extension"
echo.

REM Instructions for remote
echo ================================================
echo   NEXT STEPS:
echo ================================================
echo.
echo 1. Go to https://github.com/new
echo 2. Create a new repository named: AI-POWERED-STUDY-GUIDE-KEY-WORD-EXCTRACTOR
echo 3. Do NOT initialize with README (we already have one)
echo 4. Copy the repository URL
echo 5. Run these commands:
echo.
echo    git remote add origin YOUR_REPO_URL
echo    git branch -M main
echo    git push -u origin main
echo.
echo Or run this with your username:
echo    git remote add origin https://github.com/Daniel-gats/AI-POWERED-STUDY-GUIDE-KEY-WORD-EXCTRACTOR.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo ================================================
pause
