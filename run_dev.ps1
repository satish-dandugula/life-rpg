# Life RPG Development Server Launcher
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "Starting Life RPG Development Environment..." -ForegroundColor Green
Write-Host "===================================================" -ForegroundColor Cyan

# 1. Start Backend
Write-Host "[1/2] Launching FastAPI Backend on http://localhost:8000" -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; .\.venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port 8000"

# 2. Start Frontend
Write-Host "[2/2] Launching Vite Frontend on http://localhost:5173" -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "Life RPG is running!" -ForegroundColor Green
Write-Host "API Swagger Docs: http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host "Vite Application: http://localhost:5173" -ForegroundColor Yellow
Write-Host "===================================================" -ForegroundColor Cyan
