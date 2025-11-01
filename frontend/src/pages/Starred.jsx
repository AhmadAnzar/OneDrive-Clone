import { useEffect } from 'react';
import useFileStore from '../store/fileStore';
import FileList from '../components/FileList';

function Starred() {
  const { fetchFiles, files, loading } = useFileStore();

  useEffect(() => {
    fetchFiles({ starred: 'true' });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
        Starred files
      </h1>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="spinner"></div>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No starred files yet
          </p>
        </div>
      ) : (
        <FileList files={files} />
      )}
    </div>
  );
}

export default Starred;
