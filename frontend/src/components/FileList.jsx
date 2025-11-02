import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Folder, File, MoreVertical, Download, Trash2,
  Star, FileText, Image, Video, Music, Archive, Code, History, Share2, MessageSquare
} from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/helpers';
import useFileStore from '../store/fileStore';
import VersionHistoryModal from './VersionHistoryModal';
import ShareFileModal from './ShareFileModal';
import FileDetailModal from './FileDetailModal';
import FileViewer from './FileViewer';
import { toast } from 'react-toastify';

// File type icon mapping
const getFileIcon = (mimeType) => {
  if (!mimeType) return File;

  if (mimeType.startsWith('image/')) return Image;
  if (mimeType.startsWith('video/')) return Video;
  if (mimeType.startsWith('audio/')) return Music;
  if (mimeType.includes('pdf') || mimeType.includes('document')) return FileText;
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return Archive;
  if (mimeType.includes('javascript') || mimeType.includes('python') || mimeType.includes('java')) return Code;

  return File;
};

// Grid view card component
function GridCard({ file, onFileClick, handleDownload, handleDelete, handleToggleStar, handleVersionHistory, handleViewDetails, handleShare, activeMenu, setActiveMenu, onDragStart, onDragOver, onDrop, isDraggedOver, menuRef }) {
  const FileIcon = file.type === 'folder' ? Folder : getFileIcon(file.mimeType);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, file)}
      onDragOver={file.type === 'folder' ? onDragOver : undefined}
      onDrop={file.type === 'folder' ? (e) => onDrop(e, file) : undefined}
      className={`bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-onedrive-blue dark:hover:border-onedrive-blue hover:shadow-md transition-all duration-150 cursor-pointer group relative ${
        isDraggedOver ? 'border-onedrive-blue bg-blue-50 dark:bg-blue-900/20' : ''
      }`}
    >
      <div
        onClick={() => onFileClick(file)}
        className="p-4"
      >
        {/* File icon */}
        <div className="flex items-start justify-between mb-3">
          <div className={`p-3 rounded-lg ${
            file.type === 'folder'
              ? 'bg-blue-50 dark:bg-blue-900/20'
              : 'bg-gray-50 dark:bg-gray-800'
          }`}>
            <FileIcon className={`h-10 w-10 ${
              file.type === 'folder'
                ? 'text-onedrive-blue'
                : 'text-gray-600 dark:text-gray-400'
            }`} />
          </div>
        </div>

        {/* File name */}
        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate mb-1 pr-12" title={file.name}>
          {file.name}
        </h3>

        {/* File info */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>{formatRelativeTime(file.createdAt)}</span>
            {file.type === 'file' && <span>{formatBytes(file.size)}</span>}
          </div>
          {file.owner && (
            <div className="text-xs text-gray-400 dark:text-gray-500 truncate" title={`Owner: ${file.owner.name || file.owner.email}`}>
              {file.owner.name || file.owner.email}
            </div>
          )}
        </div>
      </div>

      {/* Star and More menu buttons */}
      <div className="absolute top-2 right-2 flex items-center gap-1">
        {file.isStarred && (
          <div className="p-1.5">
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
          </div>
        )}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setActiveMenu(activeMenu === file._id ? null : file._id);
          }}
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <MoreVertical className="h-4 w-4 text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      {/* Dropdown menu */}
      {activeMenu === file._id && (
        <div ref={menuRef} className="absolute right-2 top-10 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-10">
          {file.type === 'file' && (
            <>
              <button
                onClick={() => handleDownload(file)}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Download className="h-4 w-4 mr-3" />
                Download
              </button>
              <button
                onClick={() => handleVersionHistory(file)}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <History className="h-4 w-4 mr-3" />
                Version History
              </button>
            </>
          )}
          <button
            onClick={() => handleViewDetails(file)}
            className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <MessageSquare className="h-4 w-4 mr-3" />
            Details & Comments
          </button>
          <button
            onClick={() => handleShare(file)}
            className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Share2 className="h-4 w-4 mr-3" />
            Share
          </button>
          <button
            onClick={() => handleToggleStar(file._id)}
            className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Star className="h-4 w-4 mr-3" />
            {file.isStarred ? 'Unstar' : 'Star'}
          </button>
          <button
            onClick={() => handleDelete(file._id)}
            className="w-full flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <Trash2 className="h-4 w-4 mr-3" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

// List view row component
function ListRow({ file, onFileClick, handleDownload, handleDelete, handleToggleStar, handleVersionHistory, handleViewDetails, handleShare, activeMenu, setActiveMenu, onDragStart, onDragOver, onDrop, isDraggedOver, menuRef }) {
  const FileIcon = file.type === 'folder' ? Folder : getFileIcon(file.mimeType);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, file)}
      onDragOver={file.type === 'folder' ? onDragOver : undefined}
      onDrop={file.type === 'folder' ? (e) => onDrop(e, file) : undefined}
      className={`bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer group ${
        isDraggedOver ? 'bg-blue-50 dark:bg-blue-900/20' : ''
      }`}
    >
      <div
        onClick={() => onFileClick(file)}
        className="flex items-center px-4 py-3"
      >
        {/* Icon */}
        <div className="flex-shrink-0 mr-3">
          <FileIcon className={`h-5 w-5 ${
            file.type === 'folder'
              ? 'text-onedrive-blue'
              : 'text-gray-600 dark:text-gray-400'
          }`} />
        </div>

        {/* Name */}
        <div className="flex-1 min-w-0 mr-4">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate" title={file.name}>
            {file.name}
          </p>
          {file.owner && (
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5" title={`Owner: ${file.owner.name || file.owner.email}`}>
              {file.owner.name || file.owner.email}
            </p>
          )}
        </div>

        {/* Modified */}
        <div className="hidden md:block w-32 mr-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formatRelativeTime(file.createdAt)}
          </p>
        </div>

        {/* Size */}
        <div className="hidden sm:block w-24 mr-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {file.type === 'file' ? formatBytes(file.size) : '-'}
          </p>
        </div>

        {/* Star */}
        <div className="w-6 mr-2">
          {file.isStarred && (
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
          )}
        </div>

        {/* More button */}
        <div className="relative flex-shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setActiveMenu(activeMenu === file._id ? null : file._id);
            }}
            className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <MoreVertical className="h-4 w-4 text-gray-600 dark:text-gray-400" />
          </button>

          {/* Dropdown menu */}
          {activeMenu === file._id && (
            <div ref={menuRef} className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-10">
              {file.type === 'file' && (
                <>
                  <button
                    onClick={() => handleDownload(file)}
                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <Download className="h-4 w-4 mr-3" />
                    Download
                  </button>
                  <button
                    onClick={() => handleVersionHistory(file)}
                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <History className="h-4 w-4 mr-3" />
                    Version History
                  </button>
                </>
              )}
              <button
                onClick={() => handleViewDetails(file)}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <MessageSquare className="h-4 w-4 mr-3" />
                Details & Comments
              </button>
              <button
                onClick={() => handleShare(file)}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Share2 className="h-4 w-4 mr-3" />
                Share
              </button>
              <button
                onClick={() => handleToggleStar(file._id)}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Star className="h-4 w-4 mr-3" />
                {file.isStarred ? 'Unstar' : 'Star'}
              </button>
              <button
                onClick={() => handleDelete(file._id)}
                className="w-full flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <Trash2 className="h-4 w-4 mr-3" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FileList({ files }) {
  const navigate = useNavigate();
  const { downloadFile, deleteFile, toggleStar, viewMode, currentFolder, setCurrentFolder, moveFile, fetchFiles, sortBy, sortOrder } = useFileStore();
  const [activeMenu, setActiveMenu] = useState(null);
  const [draggedFile, setDraggedFile] = useState(null);
  const [draggedOverFolder, setDraggedOverFolder] = useState(null);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showFileDetail, setShowFileDetail] = useState(false);
  const [showFileViewer, setShowFileViewer] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const menuRef = useRef(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Sort files based on current sorting preferences
  const sortedFiles = [...files].sort((a, b) => {
    // Always put folders first, but sort them among themselves
    if (a.type === 'folder' && b.type !== 'folder') return -1;
    if (a.type !== 'folder' && b.type === 'folder') return 1;

    // Apply sorting criteria to both folders and files
    let comparison = 0;

    switch (sortBy) {
      case 'name':
        comparison = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
        break;
      case 'modified':
        comparison = new Date(b.updatedAt) - new Date(a.updatedAt);
        break;
      case 'size':
        // For folders, size is 0, so we'll sort by name as fallback
        if (a.type === 'folder' && b.type === 'folder') {
          comparison = a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
        } else {
          comparison = (a.size || 0) - (b.size || 0);
        }
        break;
      default:
        comparison = 0;
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleFileClick = (file) => {
    if (file.type === 'folder') {
      setCurrentFolder(file);
      navigate(`/dashboard/folder/${file._id}`);
    } else {
      // Open file in viewer
      setSelectedFile(file);
      setShowFileViewer(true);
    }
  };

  const handleDownload = async (file) => {
    const result = await downloadFile(file._id, file.name);
    if (result.success) {
      toast.success('Download started');
    } else {
      toast.error(result.error);
    }
    setActiveMenu(null);
  };

  const handleDelete = async (fileId) => {
    if (!window.confirm('Move this item to recycle bin?')) return;

    const result = await deleteFile(fileId);
    if (result.success) {
      toast.success('Item moved to recycle bin');
    } else {
      toast.error(result.error);
    }
    setActiveMenu(null);
  };

  const handleToggleStar = async (fileId) => {
    const result = await toggleStar(fileId);
    if (!result.success) {
      toast.error(result.error);
    }
    setActiveMenu(null);
  };

  const handleVersionHistory = (file) => {
    setSelectedFile(file);
    setShowVersionHistory(true);
    setActiveMenu(null);
  };

  const handleVersionRestored = () => {
    // Refresh the file list after version is restored
    fetchFiles({ parent: currentFolder?._id || null });
  };

  const handleShare = (file) => {
    setSelectedFile(file);
    setShowShareModal(true);
    setActiveMenu(null);
  };

  const handleShared = () => {
    // Refresh the file list after sharing
    fetchFiles({ parent: currentFolder?._id || null });
  };

  const handleViewDetails = (file) => {
    setSelectedFile(file);
    setShowFileDetail(true);
    setActiveMenu(null);
  };

  const handleDragStart = (e, file) => {
    setDraggedFile(file);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, targetFolder) => {
    e.preventDefault();
    e.stopPropagation();

    setDraggedOverFolder(null);

    if (!draggedFile || draggedFile._id === targetFolder._id) {
      return;
    }

    // Prevent moving a folder into itself
    if (draggedFile.type === 'folder' && targetFolder._id === draggedFile._id) {
      toast.error('Cannot move a folder into itself');
      return;
    }

    const result = await moveFile(draggedFile._id, targetFolder._id);
    if (result.success) {
      toast.success(`Moved "${draggedFile.name}" to "${targetFolder.name}"`);
      // Refresh the file list to ensure UI is in sync with backend
      await fetchFiles({ parent: currentFolder?._id || null });
    } else {
      toast.error(result.error);
    }

    setDraggedFile(null);
  };

  const handleDragEnter = (folderId) => {
    setDraggedOverFolder(folderId);
  };

  const handleDragLeave = () => {
    setDraggedOverFolder(null);
  };

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <Folder className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">This folder is empty</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">Add files or folders to get started</p>
      </div>
    );
  }

  return (
    <>
      {viewMode === 'grid' ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          {sortedFiles.map((file) => (
            <GridCard
              key={file._id}
              file={file}
              onFileClick={handleFileClick}
              handleDownload={handleDownload}
              handleDelete={handleDelete}
              handleToggleStar={handleToggleStar}
              handleVersionHistory={handleVersionHistory}
              handleViewDetails={handleViewDetails}
              handleShare={handleShare}
              activeMenu={activeMenu}
              setActiveMenu={setActiveMenu}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              isDraggedOver={draggedOverFolder === file._id}
              menuRef={menuRef}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* List header */}
          <div className="hidden md:flex items-center px-4 py-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
            <div className="flex-shrink-0 w-5 mr-3"></div>
            <div className="flex-1 mr-4">Name</div>
            <div className="w-32 mr-4">Modified</div>
            <div className="w-24 mr-4">Size</div>
            <div className="w-6 mr-2"></div>
            <div className="w-8"></div>
          </div>

          {sortedFiles.map((file) => (
            <ListRow
              key={file._id}
              file={file}
              onFileClick={handleFileClick}
              handleDownload={handleDownload}
              handleDelete={handleDelete}
              handleToggleStar={handleToggleStar}
              handleVersionHistory={handleVersionHistory}
              handleViewDetails={handleViewDetails}
              handleShare={handleShare}
              activeMenu={activeMenu}
              setActiveMenu={setActiveMenu}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              isDraggedOver={draggedOverFolder === file._id}
              menuRef={menuRef}
            />
          ))}
        </div>
      )}

      {/* Version History Modal */}
      {showVersionHistory && selectedFile && (
        <VersionHistoryModal
          file={selectedFile}
          onClose={() => {
            setShowVersionHistory(false);
            setSelectedFile(null);
          }}
          onVersionRestored={handleVersionRestored}
        />
      )}

      {/* Share File Modal */}
      {showShareModal && selectedFile && (
        <ShareFileModal
          file={selectedFile}
          onClose={() => {
            setShowShareModal(false);
            setSelectedFile(null);
          }}
          onShared={handleShared}
        />
      )}

      {/* File Detail Modal with Comments */}
      {showFileDetail && selectedFile && (
        <FileDetailModal
          file={selectedFile}
          onClose={() => {
            setShowFileDetail(false);
            setSelectedFile(null);
          }}
        />
      )}

      {/* File Viewer Modal */}
      {showFileViewer && selectedFile && (
        <FileViewer
          file={selectedFile}
          onClose={() => {
            setShowFileViewer(false);
            setSelectedFile(null);
          }}
          onDownload={handleDownload}
          allFiles={sortedFiles.filter(f => f.type === 'file')}
          onNavigate={(newFile) => setSelectedFile(newFile)}
        />
      )}
    </>
  );
}

export default FileList;
