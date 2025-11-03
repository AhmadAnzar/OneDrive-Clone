import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Settings, X, UserPlus } from 'lucide-react';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';
import useFileStore from '../store/fileStore';
import SettingsDropdown from './SettingsDropdown';

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { theme } = useThemeStore();
  const { fetchFiles } = useFileStore();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef(null);

  // Theme colors
  const colors = {
    background: theme === 'dark' ? '#1a1a1a' : '#f5f5f5',
    text: theme === 'dark' ? '#ffffff' : '#323130',
    textSecondary: theme === 'dark' ? '#b0b0b0' : '#323130',
    menuBg: theme === 'dark' ? '#3d3d3d' : 'white',
    menuBorder: theme === 'dark' ? '#505050' : '#e5e5e5',
    storageGradient: theme === 'dark'
      ? 'linear-gradient(90deg, #1a4d7a 0%, #2d3d5a 100%)'
      : 'linear-gradient(90deg, #f9e3ff 0%, #eaf1ff 100%)',
    storageText: theme === 'dark' ? '#ffffff' : '#323130'
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserMenu]);

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
  };

  const executeSearch = () => {
    if (searchQuery.trim()) {
      // Navigate to dashboard if not already there
      if (!location.pathname.startsWith('/dashboard')) {
        navigate('/dashboard');
      }
      // Perform search
      fetchFiles({ search: searchQuery });
    } else {
      // Clear search - reset to current folder
      const folderId = location.pathname.split('/dashboard/folder/')[1];
      fetchFiles({ parent: folderId || null });
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      executeSearch();
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    // Reset to show all files in current folder
    if (location.pathname === '/dashboard' || location.pathname.startsWith('/dashboard/folder')) {
      const folderId = location.pathname.split('/dashboard/folder/')[1];
      fetchFiles({ parent: folderId || null });
    }
  };

  const formatStorageUsed = (bytes) => {
    const gb = (bytes / (1024 * 1024 * 1024)).toFixed(2);
    return `${gb} GB`;
  };

  const formatStorageLimit = (bytes) => {
    const gb = (bytes / (1024 * 1024 * 1024)).toFixed(0);
    return `${gb} GB`;
  };

  return (
    <header className="px-6 flex items-center flex-shrink-0" style={{ backgroundColor: colors.background, height: '68px' }}>
      <div className="flex items-center justify-between w-full">
        {/* Search bar on left */}
        <div style={{ width: '489px', marginLeft: '110px' }}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" style={{ width: '16px', height: '16px' }} />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={handleSearch}
              onKeyPress={handleKeyPress}
              className="w-full border-0 focus:outline-none focus:ring-1 focus:ring-gray-300 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 transition-all placeholder-gray-500 dark:placeholder-gray-400"
              style={{
                height: '32px',
                borderRadius: '16px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
                paddingLeft: '44px',
                paddingRight: '40px',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center'
              }}
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="text-gray-500" style={{ width: '16px', height: '16px' }} />
              </button>
            )}
          </div>
        </div>

        {/* Right side - Get Storage, Settings, User */}

        <div className="flex items-center space-x-2 ml-6">
          <button
            className="flex items-center rounded-full border-none cursor-pointer transition-transform hover:scale-105"
            style={{
              background: colors.storageGradient,
              boxShadow: theme === 'dark' ? '0 0 3px rgba(0, 0, 0, 0.3)' : '0 0 3px rgba(0, 0, 0, 0.05)',
              padding: '6px 15px',
              gap: '8px'
            }}
            title="Get more storage"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" style={{ width: '18px', height: '18px', fill: theme === 'dark' ? '#50b6ff' : '#0078d4' }}>
              <path d="M12 2L3 9l9 13 9-13-9-7zm0 3.3l4.71 3.7H7.29L12 5.3zm-5.35 5h10.7L12 18.6 6.65 10.3z"/>
            </svg>
            <span style={{ color: colors.storageText, fontSize: '14px', fontWeight: '400' }}>Get more storage</span>
          </button>

          <div className="relative">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Settings"
            >
              <Settings className="text-gray-600 dark:text-gray-400" style={{ width: '20px', height: '20px' }} />
            </button>

            {showSettings && (
              <SettingsDropdown onClose={() => setShowSettings(false)} />
            )}
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="rounded-full bg-primary-600 flex items-center justify-center text-[12px] font-semibold text-white" style={{ width: '36px', height: '36px' }}>
                {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
              </div>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 animate-fadeIn">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center space-x-2">
                    <img
                      src="/onedrive-logo.png"
                      alt="OneDrive"
                      className="h-5 w-5"
                    />
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">Microsoft</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                  >
                    Sign out
                  </button>
                </div>

                {/* User Profile Section */}
                <div className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-2xl font-semibold text-white">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-1">
                        {user?.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        {user?.email}
                      </p>
                      <button
                        onClick={() => {
                          navigate('/dashboard/profile');
                          setShowUserMenu(false);
                        }}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline font-medium"
                      >
                        View account
                      </button>
                    </div>
                  </div>
                </div>

                {/* Sign in with different account */}
                <div>
                  <button
                    onClick={() => {
                      handleLogout();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center px-6 py-4 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mr-3">
                      <UserPlus className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </div>
                    <span>Sign in with a different account</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
