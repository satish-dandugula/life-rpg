@echo off
echo ===================================================
echo Starting Life RPG Development Environment...
echo ===================================================

echo [1/2] Launching FastAPI Backend on http://localhost:8000
start "Life RPG Backend" cmd /k "cd backend && .venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"

echo [2/2] Launching Vite Frontend on http://localhost:5173
start "Life RPG Frontend" cmd /k "cd frontend && npm run dev"

echo ===================================================
echo Life RPG is running!
echo Backend Docs: http://localhost:8000/docs
echo Frontend App: http://localhost:5173
echo ===================================================
