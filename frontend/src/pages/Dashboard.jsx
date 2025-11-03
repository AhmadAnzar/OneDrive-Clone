import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import CreateFolderModal from '../components/CreateFolderModal';
import CreateDocumentModal from '../components/CreateDocumentModal';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';
import { initSocket } from '../services/socket';
import { useParams } from 'react-router-dom';
import useFileStore from '../store/fileStore';
import { GridDots24Regular } from '@fluentui/react-icons';

function Dashboard() {
  const { user } = useAuthStore();
  const { theme } = useThemeStore();
  const { folderId } = useParams();
  const { fetchFiles } = useFileStore();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showCreateDocument, setShowCreateDocument] = useState(false);
  const [documentType, setDocumentType] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Theme colors
  const colors = {
    background: theme === 'dark' ? '#1a1a1a' : '#f5f5f5',
    headerBg: theme === 'dark' ? '#1a1a1a' : '#f5f5f5',
    toggleBg: theme === 'dark' ? '#3d3d3d' : '#e1dfdd',
    toggleSlider: theme === 'dark' ? '#505050' : '#ffffff',
    toggleHover: theme === 'dark' ? '#4d4d4d' : '#e1dfdd',
    text: theme === 'dark' ? '#ffffff' : '#000000',
    textSecondary: theme === 'dark' ? '#b0b0b0' : '#6b7280',
    iconColor: theme === 'dark' ? '#b0b0b0' : '#605e5c',
    hoverBg: theme === 'dark' ? '#404040' : '#e1dfdd'
  };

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

  const handleCreateWord = () => {
    setDocumentType('word');
    setShowCreateDocument(true);
  };

  const handleCreateExcel = () => {
    setDocumentType('excel');
    setShowCreateDocument(true);
  };

  const handleCreatePowerPoint = () => {
    setDocumentType('powerpoint');
    setShowCreateDocument(true);
  };

  const handleCreateOneNote = () => {
    setDocumentType('onenote');
    setShowCreateDocument(true);
  };

  const handleCreateExcelSurvey = () => {
    setDocumentType('survey');
    setShowCreateDocument(true);
  };

  const handleCreateTextDocument = () => {
    setDocumentType('text');
    setShowCreateDocument(true);
  };

  const handleDocumentCreated = () => {
    setShowCreateDocument(false);
    setDocumentType(null);
    fetchFiles({ parent: folderId || null });
  };

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: colors.background, position: 'relative' }}>
      {/* Fixed Top Bar - OneDrive Logo and Photos/Files Toggle - ALWAYS 380px wide, ALWAYS visible */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '380px',
        height: '68px',
        backgroundColor: colors.headerBg,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '0 16px',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            style={{
              padding: '9px',
              borderRadius: '8px',
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.1s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.hoverBg}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            title="App launcher"
          >
            <GridDots24Regular style={{ color: colors.iconColor, fontSize: '32px' }} />
          </button>

          <img
            src="/onedrive-logo.png"
            alt="OneDrive"
            style={{ height: '36px', width: '36px' }}
          />

          <div style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            backgroundColor: colors.toggleBg,
            borderRadius: '16px',
            padding: '3px',
            width: '130px',
            height: '36px'
          }}>
            <div
              style={{
                position: 'absolute',
                backgroundColor: colors.toggleSlider,
                borderRadius: '13px',
                width: 'calc(50% - 3px)',
                height: 'calc(100% - 6px)',
                top: '3px',
                left: '3px',
                transform: location.pathname === '/dashboard/photos' ? 'translateX(0)' : 'translateX(calc(100% + 3px))',
                transition: 'transform 0.2s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.12)'
              }}
            />

            <button
              onClick={() => navigate('/dashboard/photos')}
              style={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                border: 'none',
                background: 'none',
                color: location.pathname === '/dashboard/photos' ? colors.text : colors.textSecondary,
                transition: 'color 0.2s'
              }}
            >
              Photos
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                textAlign: 'center',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                border: 'none',
                background: 'none',
                color: location.pathname === '/dashboard' || location.pathname.startsWith('/dashboard/folder') ? colors.text : colors.textSecondary,
                transition: 'color 0.2s'
              }}
            >
              Files
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar - Collapsible from 345px to 64px */}
      <div style={{
        paddingTop: '68px', // Space for fixed top bar
        flexShrink: 0
      }}>
        <Sidebar
          onCreateFolder={handleCreateFolderClick}
          onUpload={handleUploadClick}
          onFolderUpload={handleFolderUploadClick}
          onCreateWord={handleCreateWord}
          onCreateExcel={handleCreateExcel}
          onCreatePowerPoint={handleCreatePowerPoint}
          onCreateOneNote={handleCreateOneNote}
          onCreateExcelSurvey={handleCreateExcelSurvey}
          onCreateTextDocument={handleCreateTextDocument}
          isCollapsed={sidebarCollapsed}
          setIsCollapsed={setSidebarCollapsed}
        />
      </div>

      {/* Main content area */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        backgroundColor: colors.background
      }}>
        {/* Header - Fixed position, doesn't move */}
        <div style={{
          position: 'fixed',
          left: '380px',
          top: 0,
          right: 0,
          height: '68px',
          zIndex: 50,
          backgroundColor: colors.headerBg
        }}>
          <Header />
        </div>

        {/* Main content - Moves with sidebar */}
        <main style={{
          flex: 1,
          overflow: 'auto',
          backgroundColor: colors.background,
          marginTop: '68px' // Space for fixed header
        }}>
          <Outlet context={{ fileInputRef, folderInputRef }} />
        </main>
      </div>

      {showCreateFolder && (
        <CreateFolderModal
          parent={folderId}
          onClose={() => setShowCreateFolder(false)}
          onSuccess={handleFolderCreated}
        />
      )}

      {showCreateDocument && documentType && (
        <CreateDocumentModal
          type={documentType}
          parent={folderId}
          onClose={() => {
            setShowCreateDocument(false);
            setDocumentType(null);
          }}
          onSuccess={handleDocumentCreated}
        />
      )}
    </div>
  );
}

export default Dashboard;
