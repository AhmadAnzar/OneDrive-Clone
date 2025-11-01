import { useEffect, useRef, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import CreateFolderModal from '../components/CreateFolderModal';
import useAuthStore from '../store/authStore';
import { initSocket } from '../services/socket';
import { useParams } from 'react-router-dom';
import useFileStore from '../store/fileStore';

function Dashboard() {
  const { user } = useAuthStore();
  const { folderId } = useParams();
  const { fetchFiles } = useFileStore();
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const [showCreateFolder, setShowCreateFolder] = useState(false);

  useEffect(() => {
    if (user) {
      initSocket(user._id);
    }
  }, [user]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFolderUploadClick = () => {
    folderInputRef.current?.click();
  };

  const handleCreateFolderClick = () => {
    setShowCreateFolder(true);
  };

  const handleFolderCreated = () => {
    setShowCreateFolder(false);
    fetchFiles({ parent: folderId || null });
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-950">
      <Sidebar
        onCreateFolder={handleCreateFolderClick}
        onUpload={handleUploadClick}
        onFolderUpload={handleFolderUploadClick}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-hidden">
          <Outlet context={{ fileInputRef, folderInputRef }} />
        </main>
      </div>

      {/* Create Folder Modal */}
      {showCreateFolder && (
        <CreateFolderModal
          parent={folderId}
          onClose={() => setShowCreateFolder(false)}
          onSuccess={handleFolderCreated}
        />
      )}
    </div>
  );
}

export default Dashboard;
