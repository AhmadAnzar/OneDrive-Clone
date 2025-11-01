import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Folder, File, MoreVertical, Download, Trash2,
  Star, FileText, Image, Video, Music, Archive, Code
} from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/helpers';
import useFileStore from '../store/fileStore';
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
function GridCard({ file, onFileClick, handleDownload, handleDelete, handleToggleStar, activeMenu, setActiveMenu }) {
  const FileIcon = file.type === 'folder' ? Folder : getFileIcon(file.mimeType);

  return (
    <div
      className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-onedrive-blue dark:hover:border-onedrive-blue hover:shadow-lg transition-all duration-200 cursor-pointer group relative"
    >
      <div
        onClick={() => onFileClick(file)}
        className="p-4"
      >
        {/* File icon and star */}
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
          {file.isStarred && (
            <Star className="h-5 w-5 text-yellow-500 fill-current" />
          )}
        </div>

        {/* File name */}
        <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate mb-1" title={file.name}>
          {file.name}
        </h3>

        {/* File info */}
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
          <span>{formatRelativeTime(file.createdAt)}</span>
          {file.type === 'file' && <span>{formatBytes(file.size)}</span>}
        </div>
      </div>

      {/* More menu button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          setActiveMenu(activeMenu === file._id ? null : file._id);
        }}
        className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <MoreVertical className="h-4 w-4 text-gray-600 dark:text-gray-400" />
      </button>

      {/* Dropdown menu */}
      {activeMenu === file._id && (
        <div className="absolute right-2 top-10 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-10">
          {file.type === 'file' && (
            <button
              onClick={() => handleDownload(file)}
              className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <Download className="h-4 w-4 mr-3" />
              Download
            </button>
          )}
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
function ListRow({ file, onFileClick, handleDownload, handleDelete, handleToggleStar, activeMenu, setActiveMenu }) {
  const FileIcon = file.type === 'folder' ? Folder : getFileIcon(file.mimeType);

  return (
    <div
      className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors cursor-pointer group"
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
        <div className="w-8 mr-2">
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
            <div className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 z-10">
              {file.type === 'file' && (
                <button
                  onClick={() => handleDownload(file)}
                  className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <Download className="h-4 w-4 mr-3" />
                  Download
                </button>
              )}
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
  const { downloadFile, deleteFile, toggleStar, viewMode } = useFileStore();
  const [activeMenu, setActiveMenu] = useState(null);

  const handleFileClick = (file) => {
    if (file.type === 'folder') {
      navigate(`/dashboard/folder/${file._id}`);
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
          {files.map((file) => (
            <GridCard
              key={file._id}
              file={file}
              onFileClick={handleFileClick}
              handleDownload={handleDownload}
              handleDelete={handleDelete}
              handleToggleStar={handleToggleStar}
              activeMenu={activeMenu}
              setActiveMenu={setActiveMenu}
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
            <div className="w-8 mr-2"></div>
            <div className="w-8"></div>
          </div>

          {files.map((file) => (
            <ListRow
              key={file._id}
              file={file}
              onFileClick={handleFileClick}
              handleDownload={handleDownload}
              handleDelete={handleDelete}
              handleToggleStar={handleToggleStar}
              activeMenu={activeMenu}
              setActiveMenu={setActiveMenu}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default FileList;
