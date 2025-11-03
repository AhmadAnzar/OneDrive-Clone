import { create } from 'zustand';
import { fileAPI } from '../services/api';

const useFileStore = create((set, get) => ({
  files: [],
  currentFolder: null,
  selectedFiles: [],
  loading: false,
  error: null,
  uploadProgress: {},
  downloadProgress: {},
  syncStatus: {}, // { [fileId]: 'synced' | 'syncing' | 'failed' | 'conflict' }
  viewMode: 'grid', // 'grid' or 'list'
  sortBy: 'name', // 'name', 'modified', 'size'
  sortOrder: 'asc', // 'asc' or 'desc'

  fetchFiles: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      // Normalize parent parameter - convert null/undefined to 'null' string for query params
      const normalizedParams = { ...params };
      if (normalizedParams.parent === null || normalizedParams.parent === undefined) {
        normalizedParams.parent = 'null';
      }

      const response = await fileAPI.getFiles(normalizedParams);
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

      set((state) => {
        // Normalize current folder ID (handle null/undefined)
        const currentParentId = state.currentFolder?._id || null;
        const newParentId = parent || null;

        // If moving to a different folder, remove from current view
        if (currentParentId !== newParentId) {
          return {
            files: state.files.filter((file) => file._id !== id),
          };
        }

        // If moving within the same folder, just update the parent
        return {
          files: state.files.map((file) =>
            file._id === id ? { ...file, parent } : file
          ),
        };
      });

      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to move' };
    }
  },

  copyFile: async (id, parent, name) => {
    try {
      const response = await fileAPI.copyFile(id, { parent, name });

      // Only add to current view if copying to current folder
      set((state) => {
        const currentParentId = state.currentFolder?._id || null;
        const targetParentId = parent || null;

        if (currentParentId === targetParentId) {
          return {
            files: [response.data, ...state.files],
          };
        }

        return state;
      });

      return { success: true, file: response.data };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Failed to copy' };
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
    const downloadId = id + Date.now();

    try {
      const response = await fileAPI.downloadFile(id, (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        set((state) => ({
          downloadProgress: { ...state.downloadProgress, [downloadId]: { name, progress } },
        }));
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      // Mark as complete
      set((state) => ({
        downloadProgress: { ...state.downloadProgress, [downloadId]: { name, progress: 100 } },
      }));

      // Clear progress after 2 seconds
      setTimeout(() => {
        set((state) => {
          const newProgress = { ...state.downloadProgress };
          delete newProgress[downloadId];
          return { downloadProgress: newProgress };
        });
      }, 2000);

      return { success: true };
    } catch (error) {
      set((state) => {
        const newProgress = { ...state.downloadProgress };
        delete newProgress[downloadId];
        return { downloadProgress: newProgress };
      });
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

  // Real-time sync handlers
  addFile: (file) => set((state) => ({
    files: [file, ...state.files],
    syncStatus: { ...state.syncStatus, [file._id]: 'synced' }
  })),

  updateFile: (fileId, updates) => set((state) => ({
    files: state.files.map((file) =>
      file._id === fileId ? { ...file, ...updates } : file
    ),
    syncStatus: { ...state.syncStatus, [fileId]: 'synced' }
  })),

  removeFile: (fileId) => set((state) => ({
    files: state.files.filter((file) => file._id !== fileId),
    syncStatus: { ...state.syncStatus, [fileId]: undefined }
  })),

  setSyncStatus: (fileId, status) => set((state) => ({
    syncStatus: { ...state.syncStatus, [fileId]: status }
  })),

  setSyncing: (fileId) => set((state) => ({
    syncStatus: { ...state.syncStatus, [fileId]: 'syncing' }
  })),

  setSynced: (fileId) => set((state) => ({
    syncStatus: { ...state.syncStatus, [fileId]: 'synced' }
  })),

  setSyncFailed: (fileId) => set((state) => ({
    syncStatus: { ...state.syncStatus, [fileId]: 'failed' }
  })),

  setSyncConflict: (fileId) => set((state) => ({
    syncStatus: { ...state.syncStatus, [fileId]: 'conflict' }
  })),
}));

export default useFileStore;
