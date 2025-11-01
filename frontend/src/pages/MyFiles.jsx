import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import useFileStore from '../store/fileStore';
import FileList from '../components/FileList';
import FileUpload from '../components/FileUpload';
import CommandBar from '../components/CommandBar';
import CreateFolderModal from '../components/CreateFolderModal';
import { toast } from 'react-toastify';

function MyFiles() {
  const { folderId } = useParams();
  const { fetchFiles, files, loading } = useFileStore();
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchFiles({ parent: folderId || null });
  }, [folderId]);

  const handleUploadComplete = () => {
    fetchFiles({ parent: folderId || null });
    toast.success('File uploaded successfully!');
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-full">
      <CommandBar
        onCreateFolder={() => setShowCreateFolder(true)}
        onUpload={handleUploadClick}
        showBreadcrumb={true}
      />

      <FileUpload
        ref={fileInputRef}
        onUploadComplete={handleUploadComplete}
        parent={folderId}
      />

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : (
          <FileList files={files} />
        )}
      </div>

      {showCreateFolder && (
        <CreateFolderModal
          parent={folderId}
          onClose={() => setShowCreateFolder(false)}
          onSuccess={() => {
            setShowCreateFolder(false);
            fetchFiles({ parent: folderId || null });
          }}
        />
      )}
    </div>
  );
}

export default MyFiles;
