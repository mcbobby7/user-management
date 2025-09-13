# User Management System - Makefile
# This Makefile provides convenient commands to manage the application

.PHONY: help install dev build start test clean db-setup db-start db-stop db-reset db-migrate db-studio docker-up docker-down docker-build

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
	@echo " Docker is installed and running"

check-node: ## Check if Node.js is installed
	@echo "🔍 Checking Node.js installation..."
	@if ! command -v node >/dev/null 2>&1; then \
		echo "❌ Node.js is not installed. Please install Node.js 22+ first."; \
		echo "Visit: https://nodejs.org/"; \
		exit 1; \
	fi
	@echo " Node.js is installed: $$(node --version)"

# Development Commands
install: ## Install all dependencies
	@echo "📦 Installing dependencies..."
	npm install
	@echo " Dependencies installed successfully"

dev: ## Start development server
	@echo "🚀 Starting development server..."
	npm run dev

build: ## Build the application for production
	@echo "🔨 Building application..."
	npm run build
	@echo " Build completed successfully"

start: ## Start production server
	@echo "🚀 Starting production server..."
	npm run start

# Testing Commands
test: ## Run all tests
	@echo "🧪 Running tests..."
	npm run test

test-ui: ## Run tests with UI
	@echo "🧪 Running tests with UI..."
	npm run test:ui

test-headed: ## Run tests in headed mode
	@echo "🧪 Running tests in headed mode..."
	npm run test:headed

# Database Commands
db-setup: ## Set up PostgreSQL database with Docker
	@echo "🐘 Setting up PostgreSQL database..."
	@if ! docker ps | grep -q user-management-db; then \
		echo "Starting PostgreSQL container..."; \
		docker run -d \
			--name user-management-db \
			-e POSTGRES_DB=user_management \
			-e POSTGRES_USER=postgres \
			-e POSTGRES_PASSWORD=postgres \
			-p 5432:5432 \
			postgres:15-alpine; \
		echo "Waiting for database to be ready..."; \
		sleep 10; \
		echo " Database is ready!"; \
	else \
		echo " Database container already running"; \
	fi

db-start: ## Start existing PostgreSQL container
	@echo "🐘 Starting PostgreSQL database..."
	@if docker ps -a | grep -q user-management-db; then \
		docker start user-management-db; \
		echo " Database started successfully"; \
	else \
		echo "❌ Database container not found. Run 'make db-setup' first"; \
	fi

db-stop: ## Stop PostgreSQL container
	@echo "🐘 Stopping PostgreSQL database..."
	@if docker ps | grep -q user-management-db; then \
		docker stop user-management-db; \
		echo " Database stopped successfully"; \
	else \
		echo " Database is already stopped"; \
	fi

db-reset: ## Reset PostgreSQL database (remove and recreate)
	@echo "🔄 Resetting PostgreSQL database..."
	@if docker ps -a | grep -q user-management-db; then \
		docker stop user-management-db 2>/dev/null || true; \
		docker rm user-management-db; \
	fi
	@make db-setup

db-migrate: ## Run database migrations
	@echo "🔄 Running database migrations..."
	npx prisma generate
	npx prisma db push
	@echo " Database migrations completed"

db-studio: ## Open Prisma Studio
	@echo "🎨 Opening Prisma Studio..."
	npx prisma studio

# Docker Commands
docker-up: ## Start application with Docker Compose
	@echo "🐳 Starting application with Docker Compose..."
	docker-compose up -d
	@echo " Application started with Docker Compose"

docker-down: ## Stop Docker Compose services
	@echo "🐳 Stopping Docker Compose services..."
	docker-compose down
	@echo " Docker Compose services stopped"

docker-build: ## Build Docker image
	@echo "🐳 Building Docker image..."
	docker build -t user-management .
	@echo " Docker image built successfully"

# Environment Setup
setup-env: ## Set up environment file
	@echo "⚙️ Setting up environment file..."
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo " Environment file created from .env.example"; \
		echo " Please update .env with your database credentials"; \
	else \
		echo " Environment file already exists"; \
	fi

# Full Setup
setup: check-node check-docker setup-env install db-setup db-migrate ## Complete project setup
	@echo ""
	@echo "🎉 Project setup completed!"
	@echo ""
	@echo "Next steps:"
	@echo "1. Update .env file with your database credentials"
	@echo "2. Run 'make dev' to start the development server"
	@echo "3. Open http://localhost:3000 in your browser"

# Development Workflow
dev-full: db-start dev ## Start database and development server

# Cleanup Commands
clean: ## Clean up node_modules and build files
	@echo "🧹 Cleaning up..."
	rm -rf node_modules
	rm -rf .next
	rm -rf dist
	@echo " Cleanup completed"

clean-docker: ## Clean up Docker containers and images
	@echo "🧹 Cleaning up Docker resources..."
	@if docker ps -a | grep -q user-management-db; then \
		docker stop user-management-db; \
		docker rm user-management-db; \
	fi
	docker system prune -f
	@echo " Docker cleanup completed"

# Production Commands
prod-setup: install build ## Set up for production
	@echo "🚀 Production setup completed"

# Utility Commands
logs: ## Show application logs
	@echo "📋 Showing application logs..."
	docker-compose logs -f app

db-logs: ## Show database logs
	@echo "📋 Showing database logs..."
	docker-compose logs -f postgres

status: ## Show status of all services
	@echo "📊 Service Status:"
	@echo ""
	@echo "Docker Containers:"
	@docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
	@echo ""
	@echo "Application Status:"
	@if curl -s http://localhost:3000 > /dev/null; then \
		echo " Application is running on http://localhost:3000"; \
	else \
		echo "❌ Application is not running"; \
	fi

# Quick Commands
quick-start: setup dev-full ## Quick start (setup + start everything)
	@echo ""
	@echo "🎉 Quick start completed!"
	@echo "Application should be running at http://localhost:3000"

# One-liner commands for common tasks
start-dev: db-start dev ## Start development (alias for dev-full)
start-prod: build start ## Start production server
restart: db-stop db-start dev ## Restart everything

# Database Connection Test
db-test: ## Test database connection
	@echo "🔍 Testing database connection..."
	@if docker ps | grep -q user-management-db; then \
		echo " Database container is running"; \
		if docker exec user-management-db pg_isready -U postgres; then \
			echo " Database is accepting connections"; \
		else \
			echo "❌ Database is not accepting connections"; \
		fi; \
	else \
		echo "❌ Database container is not running"; \
	fi
