@echo off
REM PwaniVote Backend Quick Start Script
REM This script checks prerequisites and starts all required services

echo ========================================
echo PwaniVote Backend Infrastructure Setup
echo ========================================
echo.

REM Check if PostgreSQL is installed
echo [1/6] Checking PostgreSQL...
where psql >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] PostgreSQL not found. Please install PostgreSQL first.
    echo Download from: https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)
echo [OK] PostgreSQL found

REM Check if Redis is installed
echo [2/6] Checking Redis...
where redis-server >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Redis not found. Please install Redis first.
    echo Download from: https://github.com/microsoftarchive/redis/releases
    pause
    exit /b 1
)
echo [OK] Redis found

REM Check if Python virtual environment exists
echo [3/6] Checking Python virtual environment...
if not exist "..\venv\Scripts\activate.bat" (
    echo [ERROR] Virtual environment not found.
    echo Please create it first: python -m venv venv
    pause
    exit /b 1
)
echo [OK] Virtual environment found

REM Activate virtual environment
echo [4/6] Activating virtual environment...
call ..\venv\Scripts\activate.bat

REM Check if requirements are installed
echo [5/6] Checking dependencies...
python -c "import django" 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] Dependencies not installed. Installing now...
    pip install -r requirements.txt
)
echo [OK] Dependencies ready

REM Check if .env file exists
echo [6/6] Checking configuration...
if not exist ".env" (
    echo [WARNING] .env file not found. Creating from template...
    copy .env.example .env
    echo [ACTION REQUIRED] Please edit .env file with your configuration
    echo Press any key to open .env file...
    pause >nul
    notepad .env
)
echo [OK] Configuration ready

echo.
echo ========================================
echo Starting Services...
echo ========================================
echo.

REM Start Redis in a new window
echo Starting Redis server...
start "Redis Server" redis-server

REM Wait a moment for Redis to start
timeout /t 2 /nobreak >nul

REM Run migrations
echo Running database migrations...
python manage.py migrate

REM Create logs directory if it doesn't exist
if not exist "logs" mkdir logs

REM Collect static files
echo Collecting static files...
python manage.py collectstatic --noinput

echo.
echo ========================================
echo All services ready!
echo ========================================
echo.
echo To complete the setup, open 3 more terminals and run:
echo.
echo Terminal 1 - Django Server:
echo   cd backend
echo   ..\venv\Scripts\activate
echo   python manage.py runserver 127.0.0.1:8000
echo.
echo Terminal 2 - Celery Worker:
echo   cd backend
echo   ..\venv\Scripts\activate
echo   celery -A config worker --loglevel=info --pool=solo
echo.
echo Terminal 3 - Celery Beat:
echo   cd backend
echo   ..\venv\Scripts\activate
echo   celery -A config beat --loglevel=info
echo.
echo API Documentation will be available at:
echo   http://127.0.0.1:8000/api/docs/
echo.
pause
