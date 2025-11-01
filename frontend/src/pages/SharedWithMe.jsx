import { useEffect, useState } from 'react';
import { shareAPI } from '../services/api';
import FileList from '../components/FileList';
import { toast } from 'react-toastify';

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
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
        Shared with me
      </h1>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="spinner"></div>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No files shared with you yet
          </p>
        </div>
      ) : (
        <FileList files={files} />
      )}
    </div>
  );
}

export default SharedWithMe;
