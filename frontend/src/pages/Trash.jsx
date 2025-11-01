import { useEffect, useState } from 'react';
import { trashAPI } from '../services/api';
import { toast } from 'react-toastify';
import { Trash2, RotateCcw } from 'lucide-react';
import { formatBytes, formatRelativeTime } from '../utils/helpers';

function Trash() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Trash
        </h1>
        {files.length > 0 && (
          <button onClick={handleEmptyTrash} className="btn-secondary">
            Empty Trash
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="spinner"></div>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-12">
          <Trash2 className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Trash is empty
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Deleted
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {files.map((file) => (
                <tr key={file._id}>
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
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button
                      onClick={() => handleRestore(file._id)}
                      className="text-primary-600 hover:text-primary-900 inline-flex items-center"
                    >
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Restore
                    </button>
                    <button
                      onClick={() => handlePermanentDelete(file._id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Trash;
