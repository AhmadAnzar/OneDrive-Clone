import { useState, useEffect, useRef } from 'react';
import { FiFile, FiFolder, FiMove, FiTrash2, FiShare2, FiStar, FiDownload, FiMoreVertical } from 'react-icons/fi';
import useFileStore from '../store/fileStore';
import useAuthStore from '../store/authStore';

const FileContextMenu = ({ file, position, onClose, onRename, onShare }) => {
  const { downloadFile, toggleStar, deleteFile, moveFile } = useFileStore();
  const { user } = useAuthStore();
  const [showMoveOptions, setShowMoveOptions] = useState(false);
  const [folders, setFolders] = useState([]);
  const menuRef = useRef(null);
  const moveMenuRef = useRef(null);

  useEffect(() => {
    const fetchFolders = async () => {
      // Fetch all folders for the move menu
      // In a real app, you might want to implement pagination or virtual scrolling for many folders
      const response = await fileAPI.getFiles({ type: 'folder' });
      setFolders(response.data.filter(folder => folder._id !== file._id)); // Exclude current folder
    };
    fetchFolders();
  }, [file._id]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target) && 
          (!moveMenuRef.current || !moveMenuRef.current.contains(event.target))) {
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
      onClose();
    } catch (error) {
      console.error('Error moving file:', error);
    }
  };

  if (!position) return null;

  return (
    <>
      <div 
        ref={menuRef}
        className="fixed bg-white shadow-lg rounded-md py-2 z-50 w-48"
        style={{
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
      >
        {file.type === 'file' && (
          <button
            onClick={() => {
              downloadFile(file._id, file.name);
              onClose();
            }}
            className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center"
          >
            <FiDownload className="mr-2" /> Download
          </button>
        )}
        
        <button
          onClick={() => {
            toggleStar(file._id);
            onClose();
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center"
        >
          <FiStar className="mr-2" />
          {file.isStarred ? 'Remove from Starred' : 'Add to Starred'}
        </button>

        <div className="relative">
          <button
            onClick={() => setShowMoveOptions(!showMoveOptions)}
            className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center justify-between"
          >
            <div className="flex items-center">
              <FiMove className="mr-2" /> Move to
            </div>
            <FiMoreVertical size={16} />
          </button>
          
          {showMoveOptions && (
            <div 
              ref={moveMenuRef}
              className="absolute left-full ml-1 bg-white shadow-lg rounded-md py-2 w-48 max-h-64 overflow-y-auto"
            >
              <button
                onClick={() => handleMove(null)}
                className={`w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center ${
                  !file.parent ? 'bg-blue-50' : ''
                }`}
              >
                <FiFolder className="mr-2" /> Root
              </button>
              
              {folders.map((folder) => (
                <button
                  key={folder._id}
                  onClick={() => handleMove(folder._id)}
                  className={`w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center ${
                    file.parent === folder._id ? 'bg-blue-50' : ''
                  }`}
                  disabled={file.parent === folder._id}
                >
                  <FiFolder className="mr-2" />
                  <span className="truncate">{folder.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => {
            onRename();
            onClose();
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-100"
        >
          Rename
        </button>

        <button
          onClick={() => {
            onShare();
            onClose();
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-100 flex items-center"
        >
          <FiShare2 className="mr-2" /> Share
        </button>

        <div className="border-t my-1"></div>

        <button
          onClick={async () => {
            if (window.confirm(`Are you sure you want to delete ${file.name}?`)) {
              await deleteFile(file._id);
              onClose();
            }
          }}
          className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 flex items-center"
        >
          <FiTrash2 className="mr-2" /> Move to Trash
        </button>
      </div>
    </>
  );
};

export default FileContextMenu;
