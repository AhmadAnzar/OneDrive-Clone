import { useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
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
  const { fetchFiles, files, loading, setCurrentFolder } = useFileStore();
  const { activities, loading: activityLoading, fetchActivities } = useActivity();
  const [showActivityPanel, setShowActivityPanel] = useState(false);

  // Enable real-time file synchronization
  useFileSync();

  useEffect(() => {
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

  return (
    <div className="flex flex-col h-full">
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

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : (
          <FileList files={files} />
        )}
      </div>

      <UploadProgressBar />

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
