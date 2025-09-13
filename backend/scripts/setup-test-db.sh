#!/bin/bash

# Test Database Setup Script
echo "Setting up test database..."

# Load test environment variables
export $(cat env.test | xargs)

# Create test database if it doesn't exist
echo "Creating test database if it doesn't exist..."
psql -h localhost -U postgres -c "CREATE DATABASE user_management_test;" 2>/dev/null || echo "Database already exists or error occurred"

# Run Prisma migrations for test database
echo "Running Prisma migrations for test database..."
npx prisma db push --schema=./prisma/schema.prisma

echo "Test database setup complete!"
