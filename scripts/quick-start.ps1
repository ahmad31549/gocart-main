# Quick Start Script for GoCart
# Run this to start the optimized development server

Write-Host "🚀 GoCart Quick Start" -ForegroundColor Cyan
Write-Host "=====================`n" -ForegroundColor Cyan

# Check if XAMPP MySQL is running
Write-Host "📊 Checking XAMPP MySQL..." -ForegroundColor Yellow
$mysqlProcess = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue

if ($mysqlProcess) {
    Write-Host "✅ MySQL is running`n" -ForegroundColor Green
} else {
    Write-Host "❌ MySQL is NOT running!" -ForegroundColor Red
    Write-Host "   Please start XAMPP MySQL first`n" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit
}

# Check if node_modules exists
if (!(Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host "✅ Dependencies installed`n" -ForegroundColor Green
}

# Ask if user wants to run database optimization
Write-Host "🔧 Do you want to optimize the database? (Recommended for first run)" -ForegroundColor Yellow
Write-Host "   This will add indexes for better performance" -ForegroundColor Gray
$optimize = Read-Host "   Run optimization? (y/n)"

if ($optimize -eq "y" -or $optimize -eq "Y") {
    Write-Host "`n📊 Running database optimization..." -ForegroundColor Yellow
    node scripts/optimize-database.js
    Write-Host ""
}

# Start development server
Write-Host "🚀 Starting development server..." -ForegroundColor Cyan
Write-Host "   URL: http://localhost:3000`n" -ForegroundColor Green

npx next dev