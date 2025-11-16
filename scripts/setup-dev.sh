#!/bin/bash
# Development Setup Script for HomeoCare
# Run this script to set up your development environment

set -e

echo "🏥 HomeoCare Development Setup"
echo "=============================="
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    exit 1
fi

if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL client not found (optional)"
fi

echo "✅ Prerequisites check passed"
echo ""

# Backend setup
echo "🔧 Setting up backend..."
cd backend

if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

echo "Activating virtual environment..."
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null

echo "Installing Python dependencies..."
pip install -q --upgrade pip
pip install -q -r requirements.txt

echo "Creating .env file..."
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "⚠️  Please edit backend/.env with your database credentials"
fi

cd ..

# Frontend setup
echo ""
echo "🎨 Setting up frontend..."
cd frontend

echo "Installing NPM dependencies..."
npm install --silent

echo "Creating .env.local file..."
if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
fi

cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "📝 Next steps:"
echo "1. Create PostgreSQL database: createdb homeocare_db"
echo "2. Edit backend/.env with your database credentials"
echo "3. Run migrations: cd backend && python manage.py migrate"
echo "4. Create superuser: python manage.py createsuperuser"
echo "5. Start backend: python manage.py runserver"
echo "6. Start frontend: cd frontend && npm run dev"
echo ""
echo "Or use Docker: docker-compose up -d"
echo ""
