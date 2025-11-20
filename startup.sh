#!/bin/bash

# Startup Automation Script for Todo Application


set -e  

echo "========================================="
echo "Todo Application Startup Script"
echo "========================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' 


echo -e "${YELLOW}Checking Docker installation...${NC}"
if ! command -v docker &> /dev/null; then
    echo "Error: Docker is not installed or not in PATH"
    exit 1
fi

if ! docker info &> /dev/null; then
    echo "Error: Docker daemon is not running"
    exit 1
fi

echo -e "${GREEN}Docker is installed and running${NC}"
echo ""

echo -e "${YELLOW}Checking Docker Compose...${NC}"
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "Error: Docker Compose is not installed"
    exit 1
fi


if docker compose version &> /dev/null; then
    COMPOSE_CMD="docker compose"
    echo -e "${GREEN}Using Docker Compose v2${NC}"
else
    COMPOSE_CMD="docker-compose"
    echo -e "${GREEN}Using Docker Compose v1${NC}"
fi
echo ""


echo -e "${YELLOW}Cleaning up existing containers (if any)...${NC}"
$COMPOSE_CMD down 2>/dev/null || true
echo -e "${GREEN}Cleanup complete${NC}"
echo ""


echo -e "${YELLOW}Building Node.js application Docker image...${NC}"
$COMPOSE_CMD build --no-cache
echo -e "${GREEN}Docker image built successfully${NC}"
echo ""

echo -e "${YELLOW}Starting containers...${NC}"
$COMPOSE_CMD up -d

echo -e "${YELLOW}Waiting for services to be ready...${NC}"
sleep 5

echo -e "${YELLOW}Checking container status...${NC}"
$COMPOSE_CMD ps

echo ""
echo -e "${GREEN}=========================================${NC}"
echo -e "${GREEN}Application started successfully!${NC}"
echo -e "${GREEN}=========================================${NC}"
echo ""
echo "Application is available at: http://localhost:10279"
echo ""
echo "API Endpoints:"
echo "  - POST   http://localhost:10279/api/todos       (Create todo)"
echo "  - GET    http://localhost:10279/api/todos       (Get all todos)"
echo "  - GET    http://localhost:10279/api/todos/:id   (Get single todo)"
echo "  - PUT    http://localhost:10279/api/todos/:id   (Update todo)"
echo "  - DELETE http://localhost:10279/api/todos/:id   (Delete todo)"
echo "  - GET    http://localhost:10279/health          (Health check)"
echo ""
echo "To view logs: $COMPOSE_CMD logs -f"
echo "To stop: $COMPOSE_CMD down"
echo ""

