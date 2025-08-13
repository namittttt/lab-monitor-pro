@echo off
echo Setting up Lab Monitor Pro on Windows...

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js is not installed. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if PostgreSQL is installed
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo PostgreSQL is not installed. Please install PostgreSQL from https://www.postgresql.org/download/windows/
    pause
    exit /b 1
)

REM Install Node.js dependencies
echo Installing Node.js dependencies...
npm install

REM Install Python dependencies
echo Installing Python dependencies...
pip install -r requirements.txt

REM Set up environment variables (you'll need to modify these)
echo Setting up environment variables...
set DB_HOST=localhost
set DB_PORT=5432
set DB_NAME=lab_monitor
set DB_USER=postgres
set DB_PASSWORD=your_password_here

echo Please update the database password in this script or set it as an environment variable.
echo Then run: npm run db:setup

pause
