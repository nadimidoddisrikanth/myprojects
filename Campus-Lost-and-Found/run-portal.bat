@echo off
title Campus Lost & Found Portal Runner
echo ==============================================================
echo    Campus Lost & Found Portal - Starting Full Stack Services
echo    VNR Vignana Jyothi Institute of Engineering & Technology
echo ==============================================================
echo.

echo [1/2] Starting Spring Boot Backend (Port 8080)...
start "Campus L&F Backend (Spring Boot)" cmd /k "cd backend && mvnw.cmd spring-boot:run"

timeout /t 6 /nobreak >nul

echo [2/2] Starting React Vite Frontend (Port 5173)...
start "Campus L&F Frontend (Vite)" cmd /k "cd frontend && npm.cmd run dev"

timeout /t 3 /nobreak >nul

echo.
echo ==============================================================
echo  Opening browser at http://localhost:5173/login ...
echo ==============================================================
start http://localhost:5173/login

echo.
echo Both servers are running! Keep the opened terminal windows alive.
echo Press any key to exit this launcher window...
pause >nul
