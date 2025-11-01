import { X, FileText, Folder, Calendar, User, HardDrive, Users } from 'lucide-react';
import { formatBytes, formatDate } from '../utils/helpers';
import CommentSection from './CommentSection';

function FileDetailModal({ file, onClose }) {
  if (!file) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            {file.type === 'folder' ? (
              <Folder className="h-6 w-6 text-yellow-500" />
            ) : (
              <FileText className="h-6 w-6 text-blue-500" />
            )}
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                {file.name}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {file.type === 'folder' ? 'Folder' : file.mimeType || 'File'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
            {/* Left column - File details */}
            <div className="lg:col-span-1 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                  File Details
                </h3>
                <div className="space-y-3">
                  {file.type === 'file' && (
                    <div className="flex items-center space-x-3">
                      <HardDrive className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Size</p>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {formatBytes(file.size)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Owner</p>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {file.owner?.name || 'Unknown'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Created</p>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {formatDate(file.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Modified</p>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {formatDate(file.updatedAt)}
                      </p>
                    </div>
                  </div>

                  {file.sharedWith && file.sharedWith.length > 0 && (
                    <div className="flex items-start space-x-3">
                      <Users className="h-4 w-4 text-gray-500 mt-1" />
                      <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Shared with</p>
                        <div className="mt-1 space-y-1">
                          {file.sharedWith.map((share, index) => (
                            <p key={index} className="text-sm text-gray-900 dark:text-white">
                              {share.user?.name || share.user?.email}
                              <span className="text-xs text-gray-500 ml-2">
                                ({share.permission})
                              </span>
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {file.path && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                    Location
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 break-all">
                    {file.path}
                  </p>
                </div>
              )}
            </div>

            {/* Right column - Comments */}
            <div className="lg:col-span-2 border-l border-gray-200 dark:border-gray-700 pl-6">
              <CommentSection fileId={file._id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FileDetailModal;
