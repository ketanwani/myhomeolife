@echo off
REM Development Setup Script for HomeoCare (Windows)
REM Run this script to set up your development environment

echo =============================
echo HomeoCare Development Setup
echo =============================
echo.

REM Check prerequisites
echo Checking prerequisites...

where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Python is not installed
    exit /b 1
)

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed
    exit /b 1
)

echo Prerequisites check passed
echo.

REM Backend setup
echo Setting up backend...
cd backend

if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing Python dependencies...
pip install --upgrade pip --quiet
pip install -r requirements.txt --quiet

echo Creating .env file...
if not exist ".env" (
    copy .env.example .env
    echo Please edit backend\.env with your database credentials
)

cd ..

REM Frontend setup
echo.
echo Setting up frontend...
cd frontend

echo Installing NPM dependencies...
call npm install

echo Creating .env.local file...
if not exist ".env.local" (
    copy .env.example .env.local
)

cd ..

echo.
echo Setup complete!
echo.
echo Next steps:
echo 1. Create PostgreSQL database: createdb homeocare_db
echo 2. Edit backend\.env with your database credentials
echo 3. Run migrations: cd backend ^&^& python manage.py migrate
echo 4. Create superuser: python manage.py createsuperuser
echo 5. Start backend: python manage.py runserver
echo 6. Start frontend: cd frontend ^&^& npm run dev
echo.
echo Or use Docker: docker-compose up -d
echo.

pause
