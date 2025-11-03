import { useState } from 'react';
import { FiFile, FiFolder, FiMoreVertical } from 'react-icons/fi';
import FileContextMenu from './FileContextMenu';

const FileItem = ({ file, onDoubleClick, onRename, onShare, onManageAccess, onViewDetails }) => {
  const [contextMenu, setContextMenu] = useState(null);
  const [showRenameInput, setShowRenameInput] = useState(false);
  const [newName, setNewName] = useState(file.name);

  const handleContextMenu = (e) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleRename = () => {
    setShowRenameInput(true);
    setNewName(file.name);
  };

  const handleRenameSubmit = (e) => {
    e.preventDefault();
    if (newName.trim() && newName !== file.name) {
      onRename(file._id, newName.trim());
    }
    setShowRenameInput(false);
  };

  return (
    <div
      className={`p-4 rounded-lg border border-transparent hover:border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer relative group ${
        contextMenu ? 'bg-gray-50' : ''
      }`}
      onDoubleClick={() => onDoubleClick(file)}
      onContextMenu={handleContextMenu}
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          {file.type === 'folder' ? (
            <FiFolder className="w-12 h-12 text-blue-500" />
          ) : (
            <FiFile className="w-12 h-12 text-gray-500" />
          )}
        </div>
        
        <div className="mt-2 w-full px-2">
          {showRenameInput ? (
            <form onSubmit={handleRenameSubmit} className="w-full">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                onBlur={() => setShowRenameInput(false)}
                autoFocus
                className="w-full text-sm text-center border rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </form>
          ) : (
            <p className="text-sm font-medium text-gray-900 truncate">
              {file.name}
            </p>
          )}
          <p className="text-xs text-gray-500">
            {file.type === 'file' ? formatFileSize(file.size) : `${file.childCount || 0} items`}
          </p>
        </div>
      </div>

      <button
        className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={(e) => {
          e.stopPropagation();
          setContextMenu({ x: e.clientX, y: e.clientY });
        }}
      >
        <FiMoreVertical className="w-4 h-4 text-gray-500" />
      </button>

      {contextMenu && (
        <FileContextMenu
          file={file}
          position={contextMenu}
          onClose={() => setContextMenu(null)}
          onRename={handleRename}
          onShare={() => onShare?.(file)}
          onManageAccess={() => onManageAccess?.(file)}
          onViewDetails={() => onViewDetails?.(file)}
        />
      )}
    </div>
  );
};

// Helper function to format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export default FileItem;
