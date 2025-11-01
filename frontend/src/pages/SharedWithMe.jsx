import { useEffect, useState } from 'react';
import { shareAPI } from '../services/api';
import FileList from '../components/FileList';
import CommandBar from '../components/CommandBar';
import { toast } from 'react-toastify';
import { Users } from 'lucide-react';

function SharedWithMe() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSharedFiles();
  }, []);

  const fetchSharedFiles = async () => {
    setLoading(true);
    try {
      const response = await shareAPI.getSharedWithMe();
      setFiles(response.data);
    } catch (error) {
      toast.error('Failed to load shared files');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <CommandBar showBreadcrumb={false} />

      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center">
          <Users className="h-6 w-6 mr-2 text-onedrive-blue" />
          Shared with me
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Users className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
              No files shared with you yet
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
              Files shared with you by others will appear here
            </p>
          </div>
        ) : (
          <FileList files={files} />
        )}
      </div>
    </div>
  );
}

export default SharedWithMe;
