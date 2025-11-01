import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getSocket } from '../services/socket';
import useFileStore from '../store/fileStore';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';

export const useFileSync = () => {
  const { folderId } = useParams();
  const { user } = useAuthStore();
  const {
    files,
    addFile,
    updateFile,
    removeFile,
    setSyncStatus,
    currentFolder,
  } = useFileStore();

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !user) return;

    // Listen for new files
    const handleFileCreated = (data) => {
      // Don't add if it was this user who created it
      if (data.userId === user._id) return;

      // Only add if it belongs to the current folder
      const currentParent = folderId || null;
      const dataParent = data.parent === 'null' ? null : data.parent;

      if (currentParent === dataParent) {
        addFile(data.file);
        toast.info(`New file added: ${data.file.name}`);
      }
    };

    // Listen for file renames
    const handleFileRenamed = (data) => {
      if (data.userId === user._id) return;

      const file = files.find(f => f._id === data.fileId);
      if (file) {
        updateFile(data.fileId, { name: data.newName });
        toast.info(`File renamed: ${data.oldName} → ${data.newName}`);
      }
    };

    // Listen for file moves
    const handleFileMoved = (data) => {
      if (data.userId === user._id) return;

      const currentParent = folderId || null;
      const oldParent = data.oldParent === 'null' ? null : data.oldParent;
      const newParent = data.newParent === 'null' ? null : data.newParent;

      // If file was moved out of current folder, remove it
      if (currentParent === oldParent && currentParent !== newParent) {
        removeFile(data.fileId);
        const file = files.find(f => f._id === data.fileId);
        if (file) {
          toast.info(`File moved: ${file.name}`);
        }
      }
    };

    // Listen for file deletions
    const handleFileDeleted = (data) => {
      if (data.userId === user._id) return;

      const file = files.find(f => f._id === data.fileId);
      if (file) {
        removeFile(data.fileId);
        toast.info(`File deleted: ${file.name}`);
      }
    };

    // Listen for file star toggles
    const handleFileStarred = (data) => {
      if (data.userId === user._id) return;

      const file = files.find(f => f._id === data.fileId);
      if (file) {
        updateFile(data.fileId, { isStarred: data.isStarred });
      }
    };

    // Listen for sync status updates
    const handleSyncUpdate = (data) => {
      setSyncStatus(data.fileId, data.status);

      if (data.status === 'conflict') {
        const file = files.find(f => f._id === data.fileId);
        if (file) {
          toast.warning(`Sync conflict detected: ${file.name}`, {
            autoClose: false,
          });
        }
      }
    };

    // Register event listeners
    socket.on('file_created', handleFileCreated);
    socket.on('file_renamed', handleFileRenamed);
    socket.on('file_moved', handleFileMoved);
    socket.on('file_deleted', handleFileDeleted);
    socket.on('file_starred', handleFileStarred);
    socket.on('sync_update', handleSyncUpdate);

    // Cleanup listeners on unmount
    return () => {
      socket.off('file_created', handleFileCreated);
      socket.off('file_renamed', handleFileRenamed);
      socket.off('file_moved', handleFileMoved);
      socket.off('file_deleted', handleFileDeleted);
      socket.off('file_starred', handleFileStarred);
      socket.off('sync_update', handleSyncUpdate);
    };
  }, [folderId, user, files, addFile, updateFile, removeFile, setSyncStatus]);
};

export default useFileSync;
