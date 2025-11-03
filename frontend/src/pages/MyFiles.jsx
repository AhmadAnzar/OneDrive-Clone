import { useEffect, useState, useCallback } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { Upload } from 'lucide-react';
import useFileStore from '../store/fileStore';
import { useActivity } from '../hooks/useActivity';
import FileList from '../components/FileList';
import FileUpload from '../components/FileUpload';
import CommandBar from '../components/CommandBar';
import UploadProgressBar from '../components/UploadProgressBar';
import ActivityPanel from '../components/ActivityPanel';
import useFileSync from '../hooks/useFileSync';
import { toast } from 'react-toastify';

function MyFiles() {
  const { folderId } = useParams();
  const { fileInputRef, folderInputRef } = useOutletContext();
  const { fetchFiles, files, loading, setCurrentFolder, uploadFile } = useFileStore();
  const { activities, loading: activityLoading, fetchActivities } = useActivity();
  const [showActivityPanel, setShowActivityPanel] = useState(false);

  // Enable real-time file synchronization
  useFileSync();

  useEffect(() => {
    // Update document title
    document.title = 'My files - OneDrive';

    fetchFiles({ parent: folderId || null });

    // Clear current folder when returning to root
    if (!folderId) {
      setCurrentFolder(null);
    }
  }, [folderId, fetchFiles, setCurrentFolder]);

  const handleUploadComplete = () => {
    fetchFiles({ parent: folderId || null });
    toast.success('File uploaded successfully!');
  };

  const handleActivityClick = () => {
    setShowActivityPanel(true);
    // Always fetch latest activities when panel opens
    fetchActivities();
  };

  // Drag and drop handler
  const onDrop = useCallback(
    async (acceptedFiles) => {
      if (acceptedFiles.length === 0) return;

      toast.info(`Uploading ${acceptedFiles.length} file(s)...`);

      for (const file of acceptedFiles) {
        const result = await uploadFile(file, folderId || null);
        if (!result.success) {
          toast.error(result.error || `Failed to upload ${file.name}`);
        }
      }

      handleUploadComplete();
    },
    [folderId, uploadFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div className="flex flex-col h-full" {...getRootProps()}>
      <input {...getInputProps()} />

      <CommandBar
        onActivityClick={handleActivityClick}
        showBreadcrumb={true}
      />

      <FileUpload
        ref={fileInputRef}
        onUploadComplete={handleUploadComplete}
        parent={folderId}
      />

      <FileUpload
        ref={folderInputRef}
        onUploadComplete={handleUploadComplete}
        parent={folderId}
        isFolder={true}
      />

      <div className="flex-1 overflow-y-auto px-6 pb-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : (
          <FileList files={files} />
        )}
      </div>

      <UploadProgressBar />

      {/* Drag and Drop Overlay */}
      {isDragActive && (
        <div className="fixed inset-0 bg-onedrive-blue bg-opacity-90 flex items-center justify-center z-50 pointer-events-none">
          <div className="text-white text-center">
            <Upload className="h-20 w-20 mx-auto mb-4 animate-bounce" />
            <p className="text-3xl font-semibold mb-2">Drop files here to upload</p>
            <p className="text-lg opacity-90">Release to start uploading</p>
          </div>
        </div>
      )}

      {/* Activity Panel */}
      <ActivityPanel
        isOpen={showActivityPanel}
        onClose={() => setShowActivityPanel(false)}
        activities={activities}
        loading={activityLoading}
      />
    </div>
  );
}

export default MyFiles;
