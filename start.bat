@echo off
echo Starting EventVista...
echo.

echo [1/3] Starting MongoDB (make sure MongoDB is running)
echo.

echo [2/3] Starting Backend Server...
start cmd /k "cd backend && npm run seed && npm run dev"
timeout /t 5

echo [3/3] Starting Frontend Server...
start cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo EventVista is starting!
echo ========================================
echo.
echo Backend will run on: http://localhost:5000
echo Frontend will run on: http://localhost:3000
echo.
echo Login with:
echo Email: admin@college.edu
echo Password: admin123
echo.
echo Press any key to exit this window...
pause > nul
