@echo off
echo Starting Distributed Banking System...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "npm start"

timeout /t 3 /nobreak >nul

echo Starting Frontend...
start "Frontend" cmd /k "cd frontend && set PORT=3245 && npm start"

echo.
echo System is starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3245
echo.



