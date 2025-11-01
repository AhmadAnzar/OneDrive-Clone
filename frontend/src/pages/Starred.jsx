import { useEffect } from 'react';
import useFileStore from '../store/fileStore';
import FileList from '../components/FileList';
import CommandBar from '../components/CommandBar';
import { Star } from 'lucide-react';

function Starred() {
  const { fetchFiles, files, loading } = useFileStore();

  useEffect(() => {
    fetchFiles({ starred: 'true' });
  }, [fetchFiles]);

  return (
    <div className="flex flex-col h-full">
      <CommandBar showBreadcrumb={false} showActions={false} />

      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center">
          <Star className="h-6 w-6 mr-2 text-yellow-500 fill-current" />
          Starred files
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <Star className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
              No starred files yet
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
              Star your important files to find them quickly
            </p>
          </div>
        ) : (
          <FileList files={files} />
        )}
      </div>
    </div>
  );
}

export default Starred;
