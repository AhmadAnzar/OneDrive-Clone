#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}   Cloud Storage - Development Setup  ${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""

# Check if MongoDB is running
echo -e "${YELLOW}Checking MongoDB...${NC}"
if pgrep -x "mongod" > /dev/null; then
    echo -e "${GREEN}✓ MongoDB is running${NC}"
else
    echo -e "${RED}✗ MongoDB is not running${NC}"
    echo ""
    echo "Please start MongoDB using one of these methods:"
    echo "  1. sudo systemctl start mongodb"
    echo "  2. sudo service mongodb start"
    echo "  3. Use Docker: docker run -d -p 27017:27017 --name mongodb mongo"
    echo "  4. Use MongoDB Atlas (see SETUP.md)"
    echo ""
    read -p "Do you want to continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo -e "${YELLOW}Starting Backend Server...${NC}"
cd backend
npm run dev &
BACKEND_PID=$!

echo ""
echo -e "${YELLOW}Waiting for backend to initialize...${NC}"
sleep 3

echo ""
echo -e "${YELLOW}Starting Frontend Server...${NC}"
cd ../frontend
npm run dev &
FRONTEND_PID=$!

echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}   Application Started Successfully   ${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "Frontend: ${GREEN}http://localhost:5173${NC}"
echo -e "Backend:  ${GREEN}http://localhost:5000${NC}"
echo ""
echo -e "Press ${RED}Ctrl+C${NC} to stop both servers"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
