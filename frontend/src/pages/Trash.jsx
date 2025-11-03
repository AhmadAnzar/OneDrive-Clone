import { useEffect, useState } from 'react';
import { trashAPI } from '../services/api';
import { toast } from 'react-toastify';
import { Trash2, RotateCcw } from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/helpers';

function Trash() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Recycle bin - OneDrive';
    fetchTrashedFiles();
  }, []);

  const fetchTrashedFiles = async () => {
    setLoading(true);
    try {
      const response = await trashAPI.getTrashedFiles();
      setFiles(response.data);
    } catch (error) {
      toast.error('Failed to load trash');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    try {
      await trashAPI.restoreFile(id);
      toast.success('File restored successfully');
      fetchTrashedFiles();
    } catch (error) {
      toast.error('Failed to restore file');
    }
  };

  const handlePermanentDelete = async (id) => {
    if (!window.confirm('Permanently delete this file? This cannot be undone.')) {
      return;
    }

    try {
      await trashAPI.permanentlyDelete(id);
      toast.success('File permanently deleted');
      fetchTrashedFiles();
    } catch (error) {
      toast.error('Failed to delete file');
    }
  };

  const handleEmptyTrash = async () => {
    if (!window.confirm('Empty trash? All files will be permanently deleted. This cannot be undone.')) {
      return;
    }

    try {
      await trashAPI.emptyTrash();
      toast.success('Trash emptied');
      fetchTrashedFiles();
    } catch (error) {
      toast.error('Failed to empty trash');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center">
          <Trash2 className="h-6 w-6 mr-2 text-red-600" />
          Recycle bin
        </h1>
        {files.length > 0 && (
          <button
            onClick={handleEmptyTrash}
            className="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            Empty recycle bin
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Trash2 className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
              Recycle bin is empty
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
              Deleted items will be kept here for 30 days
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Deleted
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
                {files.map((file) => (
                  <tr key={file._id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                        {file.name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {file.type === 'folder' ? '-' : formatBytes(file.size)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {formatRelativeTime(file.deletedAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                      <button
                        onClick={() => handleRestore(file._id)}
                        className="text-onedrive-blue hover:text-onedrive-darkBlue inline-flex items-center transition-colors"
                      >
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Restore
                      </button>
                      <button
                        onClick={() => handlePermanentDelete(file._id)}
                        className="text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
                      >
                        Delete permanently
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Trash;
