@echo off
echo Starting Backend...
cd backend
call npm run seed
call npm run dev
pause
