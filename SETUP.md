# Quick Setup Guide

## MongoDB Setup

You have two options to set up MongoDB:

### Option 1: Install MongoDB Locally (Recommended for Development)

Run the following commands in your terminal:

```bash
# Update package list
sudo apt-get update

# Install MongoDB
sudo apt-get install -y mongodb

# Start MongoDB service
sudo systemctl start mongodb

# Enable MongoDB to start on boot
sudo systemctl enable mongodb

# Check MongoDB status
sudo systemctl status mongodb
```

### Option 2: Use MongoDB Atlas (Cloud - No Installation Required)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a new cluster (M0 Free tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Update `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/cloud-storage?retryWrites=true&w=majority
   ```
   Replace `<username>` and `<password>` with your credentials

### Option 3: Use Docker (If you have Docker installed)

```bash
# Run MongoDB in Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Verify it's running
docker ps
```

## After MongoDB is Set Up

1. **Start the Backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Start the Frontend (in a new terminal):**
   ```bash
   cd frontend
   npm run dev
   ```

3. **Access the Application:**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## Troubleshooting

### MongoDB Connection Error
If you see "MongoServerError: connect ECONNREFUSED":
- Make sure MongoDB is running: `sudo systemctl status mongodb`
- Start MongoDB: `sudo systemctl start mongodb`

### Port Already in Use
- Backend (5000): Change `PORT` in `backend/.env`
- Frontend (5173): Change port in `frontend/vite.config.js`

### Permission Errors
Make sure the `backend/uploads` directory has write permissions:
```bash
chmod -R 755 backend/uploads
```
