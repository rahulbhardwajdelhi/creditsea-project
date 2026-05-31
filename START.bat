@echo off
title CreditSea LMS - Starting...
echo.
echo  Starting Loan Management System...
echo  - Backend API  : http://localhost:5000
echo  - Frontend App : http://localhost:3001
echo.
echo  Keep BOTH windows open while using the app.
echo.

start "LMS Backend" cmd /k "cd /d ""%~dp0backend"" && npm run dev"
timeout /t 3 /nobreak >nul
start "LMS Frontend" cmd /k "cd /d ""%~dp0frontend"" && npm run dev"
timeout /t 8 /nobreak >nul
start http://localhost:3001

echo.
echo  Browser opened. If page fails, wait 10 seconds and refresh.
pause
