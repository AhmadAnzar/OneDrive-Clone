import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './src/config/database.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { initTrashCleanupScheduler } from './src/services/trashScheduler.js';

// Load env vars
dotenv.config();

// Import routes
import authRoutes from './src/routes/authRoutes.js';
import fileRoutes from './src/routes/fileRoutes.js';
import trashRoutes from './src/routes/trashRoutes.js';
import shareRoutes from './src/routes/shareRoutes.js';
import versionRoutes from './src/routes/versionRoutes.js';
import commentRoutes from './src/routes/commentRoutes.js';
import notificationRoutes from './src/routes/notificationRoutes.js';
import activityRoutes from './src/routes/activityRoutes.js';

// Connect to database
connectDB();

// Initialize trash cleanup scheduler
initTrashCleanupScheduler();

// Initialize express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

// Make io accessible to our routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/trash', trashRoutes);
app.use('/api/share', shareRoutes);
app.use('/api/versions', versionRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/activities', activityRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handler
app.use(errorHandler);

// Socket.IO connection handling
const connectedUsers = new Map();

io.on('connection', (socket) => {
  if (process.env.NODE_ENV === 'development') {
    console.log('New client connected:', socket.id);
  }

  // Authenticate socket connection
  socket.on('authenticate', (userId) => {
    connectedUsers.set(userId, socket.id);
    socket.userId = userId;
    if (process.env.NODE_ENV === 'development') {
      console.log(`User ${userId} authenticated with socket ${socket.id}`);
    }
  });

  // Join file room for real-time updates
  socket.on('join_file', (fileId) => {
    socket.join(`file_${fileId}`);
    if (process.env.NODE_ENV === 'development') {
      console.log(`Socket ${socket.id} joined file room: file_${fileId}`);
    }
  });

  // Leave file room
  socket.on('leave_file', (fileId) => {
    socket.leave(`file_${fileId}`);
    if (process.env.NODE_ENV === 'development') {
      console.log(`Socket ${socket.id} left file room: file_${fileId}`);
    }
  });

  // Handle file updates
  socket.on('file_updated', (data) => {
    socket.to(`file_${data.fileId}`).emit('file_update', data);
  });

  // Handle new comments
  socket.on('new_comment', (data) => {
    socket.to(`file_${data.fileId}`).emit('comment_added', data);
  });

  // Handle sync status
  socket.on('sync_status', (data) => {
    if (socket.userId) {
      io.to(connectedUsers.get(socket.userId)).emit('sync_update', data);
    }
  });

  // Disconnect
  socket.on('disconnect', () => {
    if (socket.userId) {
      connectedUsers.delete(socket.userId);
    }
    if (process.env.NODE_ENV === 'development') {
      console.log('Client disconnected:', socket.id);
    }
  });
});

// Helper function to emit notifications to users
export const emitNotification = (userId, notification) => {
  const socketId = connectedUsers.get(userId);
  if (socketId) {
    io.to(socketId).emit('notification', notification);
  }
};

// Helper function to emit file updates
export const emitFileUpdate = (fileId, update) => {
  io.to(`file_${fileId}`).emit('file_update', update);
};

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  }
});

export { io };
