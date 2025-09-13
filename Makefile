# User Management System - Global Makefile
# This Makefile provides convenient commands to manage the entire application

.PHONY: help install dev build start test test-frontend test-backend test-all clean docker-up docker-down docker-build setup

# Default target
help: ## Show this help message
	@echo "User Management System - Available Commands:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

# Check prerequisites
check-docker: ## Check if Docker is installed and running
	@echo "🔍 Checking Docker installation..."
	@if ! command -v docker >/dev/null 2>&1; then \
		echo "❌ Docker is not installed. Please install Docker first."; \
		echo "Visit: https://docs.docker.com/get-docker/"; \
		exit 1; \
	fi
	@if ! docker info >/dev/null 2>&1; then \
		echo "❌ Docker is not running. Please start Docker first."; \
		exit 1; \
	fi
	@echo "✅ Docker is installed and running"

check-node: ## Check if Node.js is installed
	@echo "🔍 Checking Node.js installation..."
	@if ! command -v node >/dev/null 2>&1; then \
		echo "❌ Node.js is not installed. Please install Node.js 22+ first."; \
		echo "Visit: https://nodejs.org/"; \
		exit 1; \
	fi
	@echo "✅ Node.js is installed"

# Setup and Installation
setup: check-docker check-node ## Complete project setup
	@echo "🚀 Setting up User Management System..."
	@chmod +x setup.sh
	@./setup.sh

install: ## Install dependencies for both frontend and backend
	@echo "📦 Installing dependencies..."
	@echo "Installing backend dependencies..."
	@cd backend && npm install
	@echo "Installing frontend dependencies..."
	@cd frontend && npm install
	@echo "✅ Dependencies installed"

# Development
dev: ## Start both frontend and backend in development mode
	@echo "🚀 Starting development servers..."
	@echo "Starting backend server..."
	@cd backend && npm run dev &
	@echo "Starting frontend server..."
	@cd frontend && npm run dev &
	@echo "✅ Development servers started"
	@echo "Frontend: http://localhost:3000"
	@echo "Backend: http://localhost:3001"

dev-backend: ## Start only backend in development mode
	@echo "🚀 Starting backend server..."
	@cd backend && npm run dev

dev-frontend: ## Start only frontend in development mode
	@echo "🚀 Starting frontend server..."
	@cd frontend && npm run dev

# Building
build: ## Build both frontend and backend for production
	@echo "🔨 Building application..."
	@echo "Building backend..."
	@cd backend && npm run build
	@echo "Building frontend..."
	@cd frontend && npm run build
	@echo "✅ Build complete"

build-backend: ## Build only backend
	@echo "🔨 Building backend..."
	@cd backend && npm run build

build-frontend: ## Build only frontend
	@echo "🔨 Building frontend..."
	@cd frontend && npm run build

# Production
start: ## Start production servers
	@echo "🚀 Starting production servers..."
	@echo "Starting backend..."
	@cd backend && npm start &
	@echo "Starting frontend..."
	@cd frontend && npm start &
	@echo "✅ Production servers started"

# Testing
test: ## Run all tests (frontend and backend)
	@echo "🧪 Running all tests..."
	@echo "Running backend tests..."
	@cd backend && npm test
	@echo "Running frontend tests..."
	@cd frontend && npm run test
	@echo "✅ All tests completed"

test-frontend: ## Run only frontend tests
	@echo "🧪 Running frontend tests..."
	@cd frontend && npm run test

test-backend: ## Run only backend tests
	@echo "🧪 Running backend tests..."
	@cd backend && npm test

test-frontend-ui: ## Run frontend tests with UI
	@echo "🧪 Running frontend tests with UI..."
	@cd frontend && npm run test:ui

test-frontend-headed: ## Run frontend tests in headed mode
	@echo "🧪 Running frontend tests in headed mode..."
	@cd frontend && npm run test:headed

test-frontend-specific: ## Run specific frontend test suite (usage: make test-frontend-specific SUITE=auth)
	@echo "🧪 Running frontend test suite: $(SUITE)"
	@cd frontend && npm run test:$(SUITE)

# Database
db-setup: check-docker ## Set up database with Docker
	@echo "🗄️ Setting up database..."
	@docker-compose up -d db
	@echo "⏳ Waiting for database to be ready..."
	@sleep 10
	@echo "🔧 Setting up database schema..."
	@cd backend && npx prisma generate && npx prisma db push
	@echo "✅ Database setup complete"

db-start: ## Start database
	@echo "🗄️ Starting database..."
	@docker-compose up -d db

db-stop: ## Stop database
	@echo "🗄️ Stopping database..."
	@docker-compose stop db

db-reset: ## Reset database (remove and recreate)
	@echo "🗄️ Resetting database..."
	@docker-compose down -v
	@docker-compose up -d db
	@sleep 10
	@cd backend && npx prisma db push --force-reset

db-migrate: ## Run database migrations
	@echo "🗄️ Running database migrations..."
	@cd backend && npx prisma migrate dev

db-studio: ## Open Prisma Studio
	@echo "🗄️ Opening Prisma Studio..."
	@cd backend && npx prisma studio

# Docker
docker-up: check-docker ## Start all services with Docker Compose
	@echo "🐳 Starting all services with Docker Compose..."
	@docker-compose up -d
	@echo "✅ All services started"
	@echo "Frontend: http://localhost:3000"
	@echo "Backend: http://localhost:3001"
	@echo "Database: localhost:5432"

docker-down: ## Stop all Docker Compose services
	@echo "🐳 Stopping all services..."
	@docker-compose down

docker-build: ## Build Docker images
	@echo "🐳 Building Docker images..."
	@docker-compose build

docker-logs: ## View Docker Compose logs
	@echo "🐳 Viewing logs..."
	@docker-compose logs -f

# Utilities
status: ## Show service status
	@echo "📊 Service Status:"
	@echo "Backend:"
	@curl -s http://localhost:3001/health >/dev/null && echo "  ✅ Running (http://localhost:3001)" || echo "  ❌ Not running"
	@echo "Frontend:"
	@curl -s http://localhost:3000 >/dev/null && echo "  ✅ Running (http://localhost:3000)" || echo "  ❌ Not running"
	@echo "Database:"
	@docker-compose ps db | grep -q "Up" && echo "  ✅ Running (localhost:5432)" || echo "  ❌ Not running"

logs: ## Show application logs
	@echo "📋 Application Logs:"
	@docker-compose logs -f

clean: ## Clean up build files and node_modules
	@echo "🧹 Cleaning up..."
	@echo "Cleaning backend..."
	@cd backend && rm -rf dist node_modules package-lock.json
	@echo "Cleaning frontend..."
	@cd frontend && rm -rf .next node_modules package-lock.json
	@echo "✅ Cleanup complete"

clean-docker: ## Clean up Docker resources
	@echo "🧹 Cleaning Docker resources..."
	@docker-compose down -v
	@docker system prune -f
	@echo "✅ Docker cleanup complete"

# Quick commands
quick-start: setup dev ## Complete setup and start development servers
	@echo "🎉 Quick start complete! Visit http://localhost:3000"

quick-test: install test ## Install dependencies and run all tests
	@echo "🎉 Quick test complete!"

# Help
help-setup: ## Show setup help
	@echo "🚀 Setup Options:"
	@echo "  make setup          - Complete automated setup"
	@echo "  make install        - Install dependencies only"
	@echo "  make db-setup       - Setup database only"
	@echo "  make quick-start    - Setup and start everything"

help-test: ## Show testing help
	@echo "🧪 Testing Options:"
	@echo "  make test                    - Run all tests"
	@echo "  make test-frontend          - Run frontend tests only"
	@echo "  make test-backend           - Run backend tests only"
	@echo "  make test-frontend-ui       - Run frontend tests with UI"
	@echo "  make test-frontend-headed   - Run frontend tests in headed mode"
	@echo "  make test-frontend-specific SUITE=auth - Run specific test suite"

help-dev: ## Show development help
	@echo "🚀 Development Options:"
	@echo "  make dev            - Start both frontend and backend"
	@echo "  make dev-frontend   - Start frontend only"
	@echo "  make dev-backend    - Start backend only"
	@echo "  make docker-up      - Start with Docker Compose"
	@echo "  make status         - Check service status"
