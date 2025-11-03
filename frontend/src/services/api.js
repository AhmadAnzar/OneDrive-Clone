import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  searchUsers: (query) => api.get('/auth/search-users', { params: { query } }),
};

// File API
export const fileAPI = {
  getFiles: (params) => api.get('/files', { params }),
  getFileById: (id) => api.get(`/files/${id}`),
  uploadFile: (formData, onProgress) =>
    api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    }),
  createFolder: (data) => api.post('/files/folder', data),
  createDocument: (data) => api.post('/files/document', data),
  renameFile: (id, data) => api.put(`/files/${id}/rename`, data),
  moveFile: (id, data) => api.put(`/files/${id}/move`, data),
  copyFile: (id, data) => api.post(`/files/${id}/copy`, data),
  deleteFile: (id) => api.delete(`/files/${id}`),
  downloadFile: (id, onProgress) => api.get(`/files/${id}/download`, {
    responseType: 'blob',
    onDownloadProgress: onProgress,
  }),
  getBreadcrumbs: (id) => api.get(`/files/${id}/breadcrumbs`),
};

// Trash API
export const trashAPI = {
  getTrashedFiles: () => api.get('/trash'),
  restoreFile: (id) => api.put(`/trash/${id}/restore`),
  permanentlyDelete: (id) => api.delete(`/trash/${id}`),
  emptyTrash: () => api.delete('/trash'),
};

// Share API
export const shareAPI = {
  shareFile: (id, data) => api.post(`/share/${id}`, data),
  removeShare: (id, userId) => api.delete(`/share/${id}/user/${userId}`),
  updatePermission: (id, userId, data) => api.put(`/share/${id}/user/${userId}`, data),
  createPublicLink: (id, data) => api.post(`/share/${id}/public`, data),
  disablePublicLink: (id) => api.delete(`/share/${id}/public`),
  getSharedWithMe: () => api.get('/share/shared-with-me'),
  getSharedByMe: () => api.get('/share/shared-by-me'),
};

// Version API
export const versionAPI = {
  getVersions: (fileId) => api.get(`/versions/${fileId}`),
  uploadVersion: (fileId, formData, onProgress) =>
    api.post(`/versions/${fileId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: onProgress,
    }),
  restoreVersion: (versionId) => api.post(`/versions/${versionId}/restore`),
  deleteVersion: (versionId) => api.delete(`/versions/${versionId}`),
};

// Comment API
export const commentAPI = {
  getComments: (fileId) => api.get(`/comments/${fileId}`),
  addComment: (fileId, data) => api.post(`/comments/${fileId}`, data),
  updateComment: (id, data) => api.put(`/comments/${id}`, data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
};

// Notification API
export const notificationAPI = {
  getNotifications: (params) => api.get('/notifications', { params }),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
};

// Activity API
export const activityAPI = {
  getActivities: (params) => api.get('/activities', { params }),
  getFileActivities: (fileId) => api.get(`/activities/file/${fileId}`),
};

// Standalone helpers
export const createDocument = (data) => fileAPI.createDocument(data);

export default api;
