#!/bin/bash

# Database setup script for Lab Monitor Pro
echo "Setting up Lab Monitor Pro database..."

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "PostgreSQL is not installed. Please install PostgreSQL first."
    echo "On Windows, download from: https://www.postgresql.org/download/windows/"
    echo "On macOS: brew install postgresql"
    echo "On Ubuntu: sudo apt-get install postgresql postgresql-contrib"
    exit 1
fi

# Set default values if environment variables are not set
DB_HOST=${DB_HOST:-localhost}
DB_PORT=${DB_PORT:-5432}
DB_NAME=${DB_NAME:-lab_monitor}
DB_USER=${DB_USER:-postgres}

echo "Database configuration:"
echo "Host: $DB_HOST"
echo "Port: $DB_PORT"
echo "Database: $DB_NAME"
echo "User: $DB_USER"

# Create database if it doesn't exist
echo "Creating database if it doesn't exist..."
createdb -h $DB_HOST -p $DB_PORT -U $DB_USER $DB_NAME 2>/dev/null || echo "Database may already exist"

# Run database schema creation
echo "Creating database schema..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f scripts/01-create-database.sql

if [ $? -eq 0 ]; then
    echo "Database schema created successfully"
else
    echo "Error creating database schema"
    exit 1
fi

# Run data seeding
echo "Seeding database with sample data..."
psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f scripts/02-seed-data.sql

if [ $? -eq 0 ]; then
    echo "Database seeded successfully"
else
    echo "Error seeding database"
    exit 1
fi

echo "Database setup completed successfully!"
echo ""
echo "You can now start the application with:"
echo "npm run dev"
echo ""
echo "Default login credentials:"
echo "Username: admin"
echo "Password: password"
