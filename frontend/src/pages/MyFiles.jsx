import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import useFileStore from '../store/fileStore';
import FileList from '../components/FileList';
import FileUpload from '../components/FileUpload';
import Toolbar from '../components/Toolbar';
import CreateFolderModal from '../components/CreateFolderModal';
import { toast } from 'react-toastify';

function MyFiles() {
  const { folderId } = useParams();
  const { fetchFiles, files, loading } = useFileStore();
  const [showCreateFolder, setShowCreateFolder] = useState(false);

  useEffect(() => {
    fetchFiles({ parent: folderId || 'root' });
  }, [folderId]);

  const handleUploadComplete = () => {
    fetchFiles({ parent: folderId || 'root' });
    toast.success('File uploaded successfully!');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          {folderId ? 'Folder' : 'My Files'}
        </h1>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowCreateFolder(true)}
            className="btn-secondary"
          >
            New Folder
          </button>
          <FileUpload onUploadComplete={handleUploadComplete} parent={folderId} />
        </div>
      </div>

      <Toolbar />

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="spinner"></div>
        </div>
      ) : (
        <FileList files={files} />
      )}

      {showCreateFolder && (
        <CreateFolderModal
          parent={folderId}
          onClose={() => setShowCreateFolder(false)}
          onSuccess={() => {
            setShowCreateFolder(false);
            fetchFiles({ parent: folderId || 'root' });
          }}
        />
      )}
    </div>
  );
}

export default MyFiles;
