import { create } from 'zustand';
import { fileAPI } from '../services/api';

const useFileStore = create((set, get) => ({
  files: [],
  currentFolder: null,
  selectedFiles: [],
  loading: false,
  error: null,
  uploadProgress: {},
  viewMode: 'grid', // 'grid' or 'list'
  sortBy: 'name', // 'name', 'date', 'size', 'type'
  sortOrder: 'asc', // 'asc' or 'desc'

  fetchFiles: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await fileAPI.getFiles(params);
      set({ files: response.data, loading: false });
    } catch (error) {
      set({ error: error.response?.data?.message || 'Failed to fetch files', loading: false });
    }
  },

  uploadFile: async (file, parent = null) => {
    const formData = new FormData();
    formData.append('file', file);
    if (parent) formData.append('parent', parent);

    const fileId = file.name + Date.now();

    try {
      const response = await fileAPI.uploadFile(formData, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        set((state) => ({
          uploadProgress: { ...state.uploadProgress, [fileId]: progress },
        }));
      });

      // Add new file to the list
      set((state) => ({
        files: [response.data, ...state.files],
        uploadProgress: { ...state.uploadProgress, [fileId]: 100 },
      }));

      // Clear progress after 2 seconds
      setTimeout(() => {
        set((state) => {
          const newProgress = { ...state.uploadProgress };
          delete newProgress[fileId];
          return { uploadProgress: newProgress };
        });
      }, 2000);

      return { success: true, file: response.data };
    } catch (error) {
      set((state) => {
        const newProgress = { ...state.uploadProgress };
        delete newProgress[fileId];
        return { uploadProgress: newProgress };
      });
      return { success: false, error: error.response?.data?.message || 'Upload failed' };
    }
  },

  createFolder: async (name, parent = null) => {
    try {
      const response = await fileAPI.createFolder({ name, parent });
      set((state) => ({
        files: [response.data, ...state.files],
      }));
      return { success: true, folder: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to create folder' };
    }
  },

  renameFile: async (id, name) => {
    try {
      const response = await fileAPI.renameFile(id, { name });
      set((state) => ({
        files: state.files.map((file) => (file._id === id ? response.data : file)),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to rename' };
    }
  },

  moveFile: async (id, parent) => {
    try {
      const response = await fileAPI.moveFile(id, { parent });
      set((state) => ({
        files: state.files.filter((file) => file._id !== id),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to move' };
    }
  },

  toggleStar: async (id) => {
    try {
      const response = await fileAPI.toggleStar(id);
      set((state) => ({
        files: state.files.map((file) => (file._id === id ? response.data : file)),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to star file' };
    }
  },

  deleteFile: async (id) => {
    try {
      await fileAPI.deleteFile(id);
      set((state) => ({
        files: state.files.filter((file) => file._id !== id),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to delete' };
    }
  },

  downloadFile: async (id, name) => {
    try {
      const response = await fileAPI.downloadFile(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to download' };
    }
  },

  setCurrentFolder: (folder) => set({ currentFolder: folder }),

  setSelectedFiles: (files) => set({ selectedFiles: files }),

  toggleFileSelection: (fileId) => {
    const { selectedFiles } = get();
    if (selectedFiles.includes(fileId)) {
      set({ selectedFiles: selectedFiles.filter((id) => id !== fileId) });
    } else {
      set({ selectedFiles: [...selectedFiles, fileId] });
    }
  },

  clearSelection: () => set({ selectedFiles: [] }),

  setViewMode: (mode) => set({ viewMode: mode }),

  setSortBy: (sortBy) => set({ sortBy }),

  setSortOrder: (sortOrder) => set({ sortOrder }),
}));

export default useFileStore;
