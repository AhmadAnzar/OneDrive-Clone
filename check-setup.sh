#!/bin/bash

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}===========================================  ${NC}"
echo -e "${GREEN}   Cloud Storage - Setup Check            ${NC}"
echo -e "${GREEN}===========================================${NC}"
echo ""

# Check Node.js
echo -n "Checking Node.js... "
if command -v node &> /dev/null; then
    VERSION=$(node -v)
    echo -e "${GREEN}✓ Found ($VERSION)${NC}"
else
    echo -e "${RED}✗ Not found${NC}"
    echo "Please install Node.js: https://nodejs.org/"
fi

# Check npm
echo -n "Checking npm... "
if command -v npm &> /dev/null; then
    VERSION=$(npm -v)
    echo -e "${GREEN}✓ Found (v$VERSION)${NC}"
else
    echo -e "${RED}✗ Not found${NC}"
fi

# Check MongoDB
echo -n "Checking MongoDB... "
if pgrep -x "mongod" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Running${NC}"
elif command -v mongod &> /dev/null; then
    echo -e "${YELLOW}⚠ Installed but not running${NC}"
    echo "  Start with: sudo systemctl start mongodb"
else
    echo -e "${RED}✗ Not installed${NC}"
    echo ""
    echo -e "${YELLOW}MongoDB Installation Options:${NC}"
    echo ""
    echo "  ${GREEN}Option 1:${NC} Install locally (requires sudo)"
    echo "    sudo apt-get update"
    echo "    sudo apt-get install -y mongodb"
    echo "    sudo systemctl start mongodb"
    echo ""
    echo "  ${GREEN}Option 2:${NC} Use Docker"
    echo "    docker run -d -p 27017:27017 --name mongodb mongo"
    echo ""
    echo "  ${GREEN}Option 3:${NC} Use MongoDB Atlas (Cloud - Free)"
    echo "    1. Sign up at: https://www.mongodb.com/cloud/atlas"
    echo "    2. Create a free cluster"
    echo "    3. Get connection string"
    echo "    4. Update MONGODB_URI in backend/.env"
    echo ""
fi

# Check backend dependencies
echo -n "Checking backend dependencies... "
if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓ Installed${NC}"
else
    echo -e "${RED}✗ Not installed${NC}"
    echo "  Run: cd backend && npm install"
fi

# Check frontend dependencies
echo -n "Checking frontend dependencies... "
if [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓ Installed${NC}"
else
    echo -e "${RED}✗ Not installed${NC}"
    echo "  Run: cd frontend && npm install"
fi

# Check .env file
echo -n "Checking backend .env... "
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✓ Found${NC}"
else
    echo -e "${YELLOW}⚠ Not found${NC}"
    echo "  Copy from: cp backend/.env.example backend/.env"
fi

echo ""
echo -e "${GREEN}===========================================${NC}"
echo ""

# Provide next steps
if pgrep -x "mongod" > /dev/null 2>&1 && [ -d "backend/node_modules" ] && [ -d "frontend/node_modules" ]; then
    echo -e "${GREEN}✓ All requirements met!${NC}"
    echo ""
    echo "To start the application, run:"
    echo -e "  ${GREEN}./start-dev.sh${NC}"
    echo ""
    echo "Or manually:"
    echo "  Terminal 1: cd backend && npm run dev"
    echo "  Terminal 2: cd frontend && npm run dev"
else
    echo -e "${YELLOW}Please complete the setup steps shown above.${NC}"
    echo "See SETUP.md for detailed instructions."
fi

echo ""
