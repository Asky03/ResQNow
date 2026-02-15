#!/bin/bash

# ResQNow Setup Script
# This script sets up the development environment

set -e

echo "🚀 ResQNow Setup Script"
echo "======================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 20+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. You'll need Docker to run the database."
    echo "   Install Docker from: https://docs.docker.com/get-docker/"
    exit 1
fi

echo "✅ Docker version: $(docker --version)"

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
else
    echo "✅ .env file already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma Client
echo "🔧 Generating Prisma Client..."
npx prisma generate

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start the database and app with: docker-compose up --build"
echo "   OR"
echo "2. For local development:"
echo "   - Start PostgreSQL: docker run -d --name resqnow-postgres -e POSTGRES_USER=resqnow -e POSTGRES_PASSWORD=resqnow123 -e POSTGRES_DB=resqnow -p 5432:5432 postgres:16-alpine"
echo "   - Run migrations: npm run db:migrate"
echo "   - Seed database: npm run db:seed"
echo "   - Start dev server: npm run dev"
echo ""
echo "3. Open http://localhost:3000"
echo ""
echo "Default credentials:"
echo "  Admin: admin@resqnow.com / admin123"
echo "  Responder: responder@resqnow.com / responder123"
