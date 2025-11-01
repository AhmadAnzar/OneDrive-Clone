import { NavLink } from 'react-router-dom';
import { Cloud, Home, Users, Star, Trash2, Plus, Menu, X, Upload, FolderPlus, FolderUp } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import useAuthStore from '../store/authStore';
import { formatBytes } from '../utils/helpers';

function Sidebar({ onCreateFolder, onUpload, onFolderUpload }) {
  const { user } = useAuthStore();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showNewMenu, setShowNewMenu] = useState(false);
  const newMenuRef = useRef(null);

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'My files', end: true },
    { to: '/dashboard/shared', icon: Users, label: 'Shared' },
    { to: '/dashboard/starred', icon: Star, label: 'Starred' },
    { to: '/dashboard/trash', icon: Trash2, label: 'Recycle bin' },
  ];

  const storagePercentage = user ? (user.storageUsed / user.storageLimit) * 100 : 0;

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (newMenuRef.current && !newMenuRef.current.contains(event.target)) {
        setShowNewMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={`bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300 flex-shrink-0 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      {/* Header with logo and collapse button */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <Cloud className="h-6 w-6 text-onedrive-blue" />
            <span className="text-base font-semibold text-gray-900 dark:text-white">
              OneDrive
            </span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          title={isCollapsed ? 'Expand' : 'Collapse'}
        >
          {isCollapsed ? <Menu className="h-5 w-5 text-gray-600 dark:text-gray-400" /> : <X className="h-5 w-5 text-gray-600 dark:text-gray-400" />}
        </button>
      </div>

      {/* New button */}
      {!isCollapsed && (
        <div className="p-4 relative" ref={newMenuRef}>
          <button
            onClick={() => setShowNewMenu(!showNewMenu)}
            className={`w-full bg-onedrive-blue hover:bg-onedrive-darkBlue text-white rounded-md px-4 py-2.5 flex items-center justify-center space-x-2 transition-colors shadow-sm ${
              showNewMenu ? 'bg-onedrive-darkBlue' : ''
            }`}
          >
            <Plus className="h-5 w-5" />
            <span className="font-medium">New</span>
          </button>

          {/* Dropdown menu */}
          {showNewMenu && (
            <div className="absolute left-4 right-4 mt-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 py-2">
              <button
                onClick={() => {
                  onCreateFolder?.();
                  setShowNewMenu(false);
                }}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <FolderPlus className="h-4 w-4 mr-3" />
                <span>New folder</span>
              </button>

              {/* Divider */}
              <div className="h-px bg-gray-200 dark:bg-gray-700 my-2"></div>

              <button
                onClick={() => {
                  onUpload?.();
                  setShowNewMenu(false);
                }}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <Upload className="h-4 w-4 mr-3" />
                <span>Upload files</span>
              </button>

              <button
                onClick={() => {
                  onFolderUpload?.();
                  setShowNewMenu(false);
                }}
                className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <FolderUp className="h-4 w-4 mr-3" />
                <span>Upload folder</span>
              </button>
            </div>
          )}
        </div>
      )}

      {isCollapsed && (
        <div className="p-2">
          <button className="w-full bg-onedrive-blue hover:bg-onedrive-darkBlue text-white rounded-md p-2.5 flex items-center justify-center transition-colors shadow-sm">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3'} py-2.5 rounded-md transition-all duration-200 group ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-900/20 text-onedrive-blue'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`
            }
            title={isCollapsed ? item.label : ''}
          >
            {({ isActive }) => (
              <>
                <item.icon className={`h-5 w-5 ${isCollapsed ? '' : 'mr-3'} ${isActive ? 'text-onedrive-blue' : 'text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200'}`} />
                {!isCollapsed && <span className={`text-sm font-medium ${isActive ? 'text-onedrive-blue' : ''}`}>{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Storage indicator */}
      {user && !isCollapsed && (
        <div className="p-4 mt-auto border-t border-gray-200 dark:border-gray-700">
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-medium">
            Storage
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 mb-2">
            <div
              className={`h-1.5 rounded-full transition-all ${
                storagePercentage > 90 ? 'bg-red-500' : storagePercentage > 75 ? 'bg-yellow-500' : 'bg-onedrive-blue'
              }`}
              style={{ width: `${Math.min(storagePercentage, 100)}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            <span className="font-medium">{formatBytes(user.storageUsed)}</span> of {formatBytes(user.storageLimit)} used
          </div>
        </div>
      )}

      {user && isCollapsed && (
        <div className="p-2 mt-auto border-t border-gray-200 dark:border-gray-700">
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
            <div
              className={`h-1.5 rounded-full ${
                storagePercentage > 90 ? 'bg-red-500' : storagePercentage > 75 ? 'bg-yellow-500' : 'bg-onedrive-blue'
              }`}
              style={{ width: `${Math.min(storagePercentage, 100)}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
