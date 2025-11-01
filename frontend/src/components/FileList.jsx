import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Folder, File, MoreVertical, Download, Trash2,
  Star, Share2, Edit2, Move
} from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/helpers';
import useFileStore from '../store/fileStore';
import { toast } from 'react-toastify';

function FileList({ files }) {
  const navigate = useNavigate();
  const { downloadFile, deleteFile, toggleStar } = useFileStore();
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
    if (!window.confirm('Move this file to trash?')) return;

    const result = await deleteFile(fileId);
    if (result.success) {
      toast.success('File moved to trash');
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

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {files.map((file) => (
        <div
          key={file._id}
          className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-shadow cursor-pointer group"
        >
          <div className="flex items-start justify-between mb-3 gap-2">
            <div
              className="flex items-center space-x-3 flex-1 min-w-0 overflow-hidden"
              onClick={() => handleFileClick(file)}
            >
              {file.type === 'folder' ? (
                <Folder className="h-10 w-10 flex-shrink-0 text-primary-500" />
              ) : (
                <File className="h-10 w-10 flex-shrink-0 text-gray-500" />
              )}
              <div className="flex-1 min-w-0 overflow-hidden">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate" title={file.name}>
                  {file.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {file.type === 'folder' ? 'Folder' : formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="relative flex-shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMenu(activeMenu === file._id ? null : file._id);
                }}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <MoreVertical className="h-5 w-5 text-gray-500" />
              </button>

              {activeMenu === file._id && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-10">
                  {file.type === 'file' && (
                    <button
                      onClick={() => handleDownload(file)}
                      className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </button>
                  )}
                  <button
                    onClick={() => handleToggleStar(file._id)}
                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Star className="h-4 w-4 mr-2" />
                    {file.isStarred ? 'Unstar' : 'Star'}
                  </button>
                  <button
                    onClick={() => handleDelete(file._id)}
                    className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <span>{formatRelativeTime(file.createdAt)}</span>
            {file.isStarred && <Star className="h-4 w-4 text-yellow-500 fill-current" />}
          </div>
        </div>
      ))}

      {files.length === 0 && (
        <div className="col-span-full text-center py-12">
          <Folder className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-gray-500 dark:text-gray-400">No files yet</p>
        </div>
      )}
    </div>
  );
}

export default FileList;
