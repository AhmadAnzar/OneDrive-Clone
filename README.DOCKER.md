# Docker Setup Guide

## Overview

This project uses **separate Dockerfiles** for frontend and backend, orchestrated by `docker-compose.yml`. This is the recommended approach for microservices architecture.

## Architecture

```
┌─────────────────┐
│   Frontend      │ (Node.js + Vite)
│   Port: 5173    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Backend       │ (Node.js + Express)
│   Port: 5000    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   MongoDB       │
│   Port: 27017   │
└─────────────────┘
```

## Prerequisites

- Docker installed
- Docker Compose installed

## Quick Start

### Start all services:
```bash
docker-compose up -d
```

### View logs:
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Stop all services:
```bash
docker-compose down
```

### Stop and remove volumes (⚠️ deletes database):
```bash
docker-compose down -v
```

## Development Workflow

### Rebuild after code changes:
```bash
# Rebuild specific service
docker-compose build backend
docker-compose build frontend

# Rebuild and restart
docker-compose up -d --build
```

### Access running containers:
```bash
# Backend shell
docker exec -it cloud-storage-backend sh

# Frontend shell
docker exec -it cloud-storage-frontend sh

# MongoDB shell
docker exec -it cloud-storage-mongodb mongosh
```

## Environment Variables

### Backend (.env in backend folder):
```
MONGODB_URI=mongodb://mongodb:27017/cloud-storage
JWT_SECRET=your-secret-key
PORT=5000
NODE_ENV=development
```

### Frontend (.env in frontend folder):
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Accessing the Application

- **Frontend:** http://localhost:5173
- **Backend API:** http://localhost:5000/api
- **MongoDB:** mongodb://localhost:27017

## Production Build

For production, create separate Dockerfiles:

### Backend Production (backend/Dockerfile.prod):
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Frontend Production (frontend/Dockerfile.prod):
```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## Troubleshooting

### Port already in use:
```bash
# Find process using port
lsof -ti:5173 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

### Clear Docker cache:
```bash
docker system prune -a --volumes
```

### Rebuild from scratch:
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

## File Structure

```
.
├── backend/
│   ├── Dockerfile              # Backend Docker config
│   ├── .dockerignore          # Backend ignore rules
│   └── ...
├── frontend/
│   ├── Dockerfile              # Frontend Docker config
│   ├── .dockerignore          # Frontend ignore rules
│   └── ...
├── docker-compose.yml          # Orchestration config
└── README.DOCKER.md           # This file
```

## Why Separate Dockerfiles?

✅ **Independent Scaling** - Scale frontend/backend separately
✅ **Better Organization** - Each service has its own config
✅ **Easier Maintenance** - Update one without affecting others
✅ **Production Ready** - Can deploy services independently
✅ **Clear Separation** - Frontend/backend concerns isolated
