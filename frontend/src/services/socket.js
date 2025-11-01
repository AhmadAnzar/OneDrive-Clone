import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const initSocket = (userId) => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      if (userId) {
        socket.emit('authenticate', userId);
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });
  }

  return socket;
};

export const getSocket = () => {
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const joinFileRoom = (fileId) => {
  if (socket) {
    socket.emit('join_file', fileId);
  }
};

export const leaveFileRoom = (fileId) => {
  if (socket) {
    socket.emit('leave_file', fileId);
  }
};

export const emitFileUpdate = (fileId, data) => {
  if (socket) {
    socket.emit('file_updated', { fileId, ...data });
  }
};

export const emitNewComment = (fileId, comment) => {
  if (socket) {
    socket.emit('new_comment', { fileId, comment });
  }
};

export default {
  initSocket,
  getSocket,
  disconnectSocket,
  joinFileRoom,
  leaveFileRoom,
  emitFileUpdate,
  emitNewComment,
};
