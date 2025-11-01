import { useEffect, useState } from 'react';
import { shareAPI } from '../services/api';
import FileList from '../components/FileList';
import CommandBar from '../components/CommandBar';
import { toast } from 'react-toastify';
import { Users, UserCheck } from 'lucide-react';

function SharedWithMe() {
  const [activeTab, setActiveTab] = useState('with-me'); // 'with-me' or 'by-me'
  const [sharedWithMeFiles, setSharedWithMeFiles] = useState([]);
  const [sharedByMeFiles, setSharedByMeFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSharedFiles();
  }, [activeTab]);

  const fetchSharedFiles = async () => {
    setLoading(true);
    try {
      if (activeTab === 'with-me') {
        const response = await shareAPI.getSharedWithMe();
        setSharedWithMeFiles(response.data);
      } else {
        const response = await shareAPI.getSharedByMe();
        setSharedByMeFiles(response.data);
      }
    } catch (error) {
      toast.error('Failed to load shared files');
    } finally {
      setLoading(false);
    }
  };

  const currentFiles = activeTab === 'with-me' ? sharedWithMeFiles : sharedByMeFiles;

  return (
    <div className="flex flex-col h-full">
      <CommandBar showBreadcrumb={false} showActions={false} />

      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center mb-4">
          <Users className="h-6 w-6 mr-2 text-onedrive-blue" />
          Shared Files
        </h1>

        {/* Tabs */}
        <div className="flex space-x-1 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('with-me')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'with-me'
                ? 'text-onedrive-blue border-b-2 border-onedrive-blue'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Users className="h-4 w-4 inline mr-2" />
            Shared with me
          </button>
          <button
            onClick={() => setActiveTab('by-me')}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'by-me'
                ? 'text-onedrive-blue border-b-2 border-onedrive-blue'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <UserCheck className="h-4 w-4 inline mr-2" />
            Shared by me
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : currentFiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            {activeTab === 'with-me' ? (
              <>
                <Users className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                  No files shared with you yet
                </p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                  Files shared with you by others will appear here
                </p>
              </>
            ) : (
              <>
                <UserCheck className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                  You haven't shared any files yet
                </p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
                  Files you share with others will appear here
                </p>
              </>
            )}
          </div>
        ) : (
          <FileList files={currentFiles} onFileAction={fetchSharedFiles} />
        )}
      </div>
    </div>
  );
}

export default SharedWithMe;
