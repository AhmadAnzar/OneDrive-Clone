import { useState, useEffect, useRef } from 'react';
import {
  Share24Regular,
  Link24Regular,
  PeopleSettings24Regular,
  Delete24Regular,
  ArrowDownload24Regular,
  Rename24Regular,
  FolderArrowRight24Regular,
  Copy24Regular,
  Info24Regular,
  ChevronRight24Regular,
  Folder24Regular
} from '@fluentui/react-icons';
import { toast } from 'react-toastify';
import { fileAPI, shareAPI } from '../services/api';
import useFileStore from '../store/fileStore';
import useAuthStore from '../store/authStore';

const FileContextMenu = ({ file, position, onClose, onRename, onShare, onManageAccess, onViewDetails }) => {
  const { downloadFile, deleteFile, moveFile, copyFile } = useFileStore();
  const { user } = useAuthStore();
  const [showMoveOptions, setShowMoveOptions] = useState(false);
  const [showCopyOptions, setShowCopyOptions] = useState(false);
  const [folders, setFolders] = useState([]);
  const menuRef = useRef(null);
  const moveMenuRef = useRef(null);
  const copyMenuRef = useRef(null);

  useEffect(() => {
    const fetchFolders = async () => {
      try {
        const response = await fileAPI.getFiles({ type: 'folder' });
        setFolders(response.data.filter(folder => folder._id !== file._id));
      } catch (error) {
        console.error('Error fetching folders:', error);
      }
    };
    fetchFolders();
  }, [file._id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target) &&
          (!moveMenuRef.current || !moveMenuRef.current.contains(event.target)) &&
          (!copyMenuRef.current || !copyMenuRef.current.contains(event.target))) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onClose]);

  const handleMove = async (targetFolderId) => {
    try {
      await moveFile(file._id, targetFolderId);
      setShowMoveOptions(false);
      onClose();
      toast.success('File moved successfully');
    } catch (error) {
      console.error('Error moving file:', error);
      toast.error('Failed to move file');
    }
  };

  const handleCopy = async (targetFolderId) => {
    try {
      await copyFile(file._id, targetFolderId);
      setShowCopyOptions(false);
      onClose();
      toast.success('File copied successfully');
    } catch (error) {
      console.error('Error copying file:', error);
      toast.error('Failed to copy file');
    }
  };

  const handleCopyLink = async () => {
    try {
      let token = file.publicLink?.token;

      // Generate public link if not already enabled
      if (!file.publicLink?.enabled || !token) {
        toast.info('Creating public link...');
        const response = await shareAPI.createPublicLink(file._id, {
          permission: 'view'
        });
        token = response.data.token;
      }

      const link = `${window.location.origin}/public/${token}`;
      await navigator.clipboard.writeText(link);
      toast.success('Link copied to clipboard');
      onClose();
    } catch (error) {
      console.error('Error copying link:', error);
      toast.error('Failed to copy link');
    }
  };

  if (!position) return null;

  return (
    <>
      <div
        ref={menuRef}
        className="fixed bg-white dark:bg-gray-800 shadow-lg rounded-md py-1 z-50 w-56 border border-gray-200 dark:border-gray-700"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
      >
        {/* Share */}
        <button
          onClick={() => {
            onShare?.();
            onClose();
          }}
          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
        >
          <Share24Regular className="mr-3" />
          Share
        </button>

        {/* Copy link */}
        <button
          onClick={handleCopyLink}
          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
        >
          <Link24Regular className="mr-3" />
          Copy link
        </button>

        {/* Manage access */}
        <button
          onClick={() => {
            onManageAccess?.();
            onClose();
          }}
          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
        >
          <PeopleSettings24Regular className="mr-3" />
          Manage access
        </button>

        <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

        {/* Delete */}
        <button
          onClick={async () => {
            if (window.confirm(`Are you sure you want to delete ${file.name}?`)) {
              await deleteFile(file._id);
              onClose();
              toast.success('Moved to trash');
            }
          }}
          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
        >
          <Delete24Regular className="mr-3" />
          Delete
        </button>

        {/* Download - Always show, but only works for files */}
        <button
          onClick={() => {
            if (file.type === 'file') {
              downloadFile(file._id, file.name);
              onClose();
              toast.success('Download started');
            } else {
              toast.info('Download is not available for folders');
            }
          }}
          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
        >
          <ArrowDownload24Regular className="mr-3" />
          Download
        </button>

        {/* Rename */}
        <button
          onClick={() => {
            onRename?.();
            onClose();
          }}
          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
        >
          <Rename24Regular className="mr-3" />
          Rename
        </button>

        {/* Move to */}
        <div className="relative">
          <button
            onClick={() => {
              setShowMoveOptions(!showMoveOptions);
              setShowCopyOptions(false);
            }}
            className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-between text-gray-700 dark:text-gray-300 text-sm"
          >
            <div className="flex items-center">
              <FolderArrowRight24Regular className="mr-3" />
              Move to
            </div>
            <ChevronRight24Regular />
          </button>

          {showMoveOptions && (
            <div
              ref={moveMenuRef}
              className="absolute left-full top-0 ml-1 bg-white dark:bg-gray-800 shadow-lg rounded-md py-1 w-56 max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700"
            >
              <button
                onClick={() => handleMove(null)}
                className={`w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-sm ${
                  !file.parent ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <Folder24Regular className="mr-3" />
                My files
              </button>

              {folders.map((folder) => (
                <button
                  key={folder._id}
                  onClick={() => handleMove(folder._id)}
                  className={`w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-sm ${
                    file.parent === folder._id ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white' : 'text-gray-700 dark:text-gray-300'
                  }`}
                  disabled={file.parent === folder._id}
                >
                  <Folder24Regular className="mr-3" />
                  <span className="truncate">{folder.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Copy to */}
        <div className="relative">
          <button
            onClick={() => {
              setShowCopyOptions(!showCopyOptions);
              setShowMoveOptions(false);
            }}
            className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-between text-gray-700 dark:text-gray-300 text-sm"
          >
            <div className="flex items-center">
              <Copy24Regular className="mr-3" />
              Copy to
            </div>
            <ChevronRight24Regular />
          </button>

          {showCopyOptions && (
            <div
              ref={copyMenuRef}
              className="absolute left-full top-0 ml-1 bg-white dark:bg-gray-800 shadow-lg rounded-md py-1 w-56 max-h-64 overflow-y-auto border border-gray-200 dark:border-gray-700"
            >
              <button
                onClick={() => handleCopy(null)}
                className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
              >
                <Folder24Regular className="mr-3" />
                My files
              </button>

              {folders.map((folder) => (
                <button
                  key={folder._id}
                  onClick={() => handleCopy(folder._id)}
                  className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
                >
                  <Folder24Regular className="mr-3" />
                  <span className="truncate">{folder.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

        {/* Details */}
        <button
          onClick={() => {
            onViewDetails?.();
            onClose();
          }}
          className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center text-gray-700 dark:text-gray-300 text-sm"
        >
          <Info24Regular className="mr-3" />
          Details
        </button>
      </div>
    </>
  );
};

export default FileContextMenu;
