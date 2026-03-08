#!/bin/bash

echo "======================================"
echo "OS Playground Setup Script"
echo "======================================"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "Error: Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "Step 1: Creating environment files..."

# Backend .env
if [ ! -f backend/.env ]; then
    cp backend/.env.example backend/.env
    echo "Created backend/.env"
fi

# Frontend .env.local
if [ ! -f frontend/.env.local ]; then
    echo "NEXT_PUBLIC_API_URL=http://localhost:8000/api" > frontend/.env.local
    echo "Created frontend/.env.local"
fi

echo "Step 2: Building executor Docker images..."
cd docker
docker build -f Dockerfile.executor.c -t os-playground-c:latest .
docker build -f Dockerfile.executor.python -t os-playground-python:latest .
docker build -f Dockerfile.executor.java -t os-playground-java:latest .
cd ..

echo "Step 3: Building application images..."
cd docker
docker-compose build
cd ..

echo "Step 4: Starting services..."
cd docker
docker-compose up -d
cd ..

echo "Step 5: Waiting for services to be ready..."
sleep 10

echo "Step 6: Running migrations..."
cd docker
docker-compose exec -T backend python manage.py migrate
cd ..

echo ""
echo "======================================"
echo "Setup Complete!"
echo "======================================"
echo ""
echo "Access the application at:"
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo "  Admin:    http://localhost:8000/admin"
echo ""
echo "To view logs:"
echo "  docker-compose -f docker/docker-compose.yml logs -f"
echo ""
echo "To stop services:"
echo "  docker-compose -f docker/docker-compose.yml down"
echo ""
