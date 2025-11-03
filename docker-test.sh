#!/bin/bash

# Docker Test & Start Script for OneDrive Clone

echo "=================================="
echo "  Docker Status Check & Start"
echo "=================================="
echo ""

# Check if Docker is running
echo "1. Checking Docker daemon..."
if sudo docker info > /dev/null 2>&1; then
    echo "✓ Docker is running"
else
    echo "✗ Docker is not running"
    echo "Please start Docker service:"
    echo "  sudo systemctl start docker"
    exit 1
fi

echo ""
echo "2. Checking existing containers..."
sudo docker ps -a

echo ""
echo "3. Current docker-compose status..."
sudo docker-compose ps

echo ""
echo "=================================="
echo "  Available Commands:"
echo "=================================="
echo ""
echo "START containers:"
echo "  sudo docker-compose up -d"
echo ""
echo "VIEW logs:"
echo "  sudo docker-compose logs -f"
echo "  sudo docker-compose logs -f backend"
echo "  sudo docker-compose logs -f frontend"
echo ""
echo "CHECK status:"
echo "  sudo docker-compose ps"
echo "  sudo docker ps"
echo ""
echo "STOP containers:"
echo "  sudo docker-compose down"
echo ""
echo "REBUILD & restart:"
echo "  sudo docker-compose up -d --build"
echo ""
echo "TEST application:"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5000/api"
echo "  MongoDB:  mongodb://localhost:27017"
echo ""
echo "=================================="
echo ""

read -p "Do you want to start the containers now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "Starting containers..."
    sudo docker-compose up -d

    echo ""
    echo "Waiting for services to start..."
    sleep 5

    echo ""
    echo "Container status:"
    sudo docker-compose ps

    echo ""
    echo "Application is ready!"
    echo "  Frontend: http://localhost:5173"
    echo "  Backend:  http://localhost:5000/api"
fi
