#!/bin/bash

# User Management System - Startup Script
# This script provides an alternative to the Makefile for starting the application

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}  $1${NC}"
}

print_success() {
    echo -e "${GREEN} $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."
    
    if ! command_exists node; then
        print_error "Node.js is not installed. Please install Node.js 22+ first."
        echo "Visit: https://nodejs.org/"
        exit 1
    fi
    
    if ! command_exists docker; then
        print_error "Docker is not installed. Please install Docker first."
        echo "Visit: https://docs.docker.com/get-docker/"
        exit 1
    fi
    
    if ! docker info >/dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
    
    print_success "All prerequisites are met"
}

# Function to setup environment
setup_environment() {
    print_status "Setting up environment..."
    
    if [ ! -f .env ]; then
        if [ -f .env.example ]; then
            cp .env.example .env
            print_success "Environment file created from .env.example"
            print_warning "Please update .env with your database credentials"
        else
            print_error ".env.example file not found"
            exit 1
        fi
    else
        print_success "Environment file already exists"
    fi
}

# Function to install dependencies
install_dependencies() {
    print_status "Installing dependencies..."
    npm install
    print_success "Dependencies installed successfully"
}

# Function to setup database
setup_database() {
    print_status "Setting up PostgreSQL database..."
    
    # Check if container already exists
    if docker ps -a | grep -q user-management-db; then
        if docker ps | grep -q user-management-db; then
            print_success "Database container is already running"
        else
            print_status "Starting existing database container..."
            docker start user-management-db
            print_success "Database container started"
        fi
    else
        print_status "Creating new database container..."
        docker run -d \
            --name user-management-db \
            -e POSTGRES_DB=user_management \
            -e POSTGRES_USER=postgres \
            -e POSTGRES_PASSWORD=postgres \
            -p 5432:5432 \
            postgres:15-alpine
        
        print_status "Waiting for database to be ready..."
        sleep 10
        print_success "Database is ready!"
    fi
}

# Function to run migrations
run_migrations() {
    print_status "Running database migrations..."
    npx prisma generate
    npx prisma db push
    print_success "Database migrations completed"
}

# Function to start development server
start_dev_server() {
    print_status "Starting development server..."
    print_success "Application should be running at http://localhost:3000"
    npm run dev
}

# Main function
main() {
    echo "🚀 User Management System - Startup Script"
    echo "=========================================="
    echo ""
    
    case "${1:-dev}" in
        "setup")
            check_prerequisites
            setup_environment
            install_dependencies
            setup_database
            run_migrations
            print_success "Setup completed successfully!"
            echo ""
            echo "Next steps:"
            echo "1. Update .env file with your database credentials"
            echo "2. Run './start.sh dev' to start the development server"
            ;;
        "dev")
            check_prerequisites
            setup_environment
            install_dependencies
            setup_database
            run_migrations
            start_dev_server
            ;;
        "db-only")
            check_prerequisites
            setup_database
            print_success "Database setup completed!"
            ;;
        "help"|"-h"|"--help")
            echo "Usage: $0 [command]"
            echo ""
            echo "Commands:"
            echo "  setup     Complete project setup"
            echo "  dev       Start development server (default)"
            echo "  db-only   Setup database only"
            echo "  help      Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0 setup    # Complete setup"
            echo "  $0 dev      # Start development"
            echo "  $0 db-only  # Setup database only"
            ;;
        *)
            print_error "Unknown command: $1"
            echo "Run '$0 help' for usage information"
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"
