import { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Bell, User, Settings, X, UserPlus, Cloud } from 'lucide-react';
import useAuthStore from '../store/authStore';
import useFileStore from '../store/fileStore';
import { useNotifications } from '../hooks/useNotifications';
import NotificationPanel from './NotificationPanel';
import SettingsDropdown from './SettingsDropdown';

function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { fetchFiles } = useFileStore();
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const userMenuRef = useRef(null);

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
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 h-14 flex items-center flex-shrink-0">
      <div className="flex items-center justify-between w-full">
        <div className="flex-1 max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search files and folders (press Enter)..."
              value={searchQuery}
              onChange={handleSearch}
              onKeyPress={handleKeyPress}
              className="w-full pl-10 pr-10 py-1.5 border-0 rounded-md focus:outline-none focus:ring-2 focus:ring-onedrive-blue bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-sm transition-all placeholder-gray-500 dark:placeholder-gray-400"
            />
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-4 ml-6">
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <Bell className="h-5 w-5 text-gray-600 dark:text-gray-400" />
              {unreadCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <NotificationPanel
                notifications={notifications}
                unreadCount={unreadCount}
                loading={loading}
                onMarkAsRead={markAsRead}
                onMarkAllAsRead={markAllAsRead}
                onDelete={deleteNotification}
                onClose={() => setShowNotifications(false)}
              />
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Settings"
            >
              <Settings className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>

            {showSettings && (
              <SettingsDropdown onClose={() => setShowSettings(false)} />
            )}
          </div>

          <div className="relative" ref={userMenuRef}>
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-primary-600 flex items-center justify-center">
                <User className="h-5 w-5 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {user?.name}
              </span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 animate-fadeIn">
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-2">
                    <Cloud className="h-5 w-5 text-blue-600" />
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
                <div className="border-t border-gray-200 dark:border-gray-700">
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
