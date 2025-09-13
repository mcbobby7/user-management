#!/bin/bash

# User Management System Setup Script
echo "🚀 Setting up User Management System..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create environment files if they don't exist
echo " Creating environment files..."

# Backend environment
if [ ! -f "backend/.env" ]; then
    cp backend/env.example backend/.env
    echo " Created backend/.env"
else
    echo "  backend/.env already exists"
fi

# Frontend environment
if [ ! -f "frontend/.env.local" ]; then
    cp frontend/env.local.example frontend/.env.local
    echo " Created frontend/.env.local"
else
    echo "  frontend/.env.local already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."

# Backend dependencies
echo "Installing backend dependencies..."
cd backend
npm install
cd ..

# Frontend dependencies
echo "Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo " Dependencies installed"

# Build and start services
echo "🐳 Starting services with Docker Compose..."

# Start database first
echo "Starting database..."
docker-compose up -d db

# Wait for database to be ready
echo " Waiting for database to be ready..."
sleep 10

# Generate Prisma client for backend
echo "🔧 Setting up database schema..."
cd backend
npx prisma generate
npx prisma db push
cd ..

# Start all services
echo "Starting all services..."
docker-compose up -d

echo " Setup complete!"
echo ""
echo " Application URLs:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:3001"
echo "   Database: localhost:5432"
echo ""
echo " Next steps:"
echo "   1. Open http://localhost:3000 in your browser"
echo "   2. Create a new account or sign in"
echo "   3. Start managing users!"
echo ""
echo " Useful commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop services: docker-compose down"
echo "   Restart services: docker-compose restart"
echo "   View database: docker-compose exec db psql -U postgres -d user_management"
