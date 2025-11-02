import { Settings, HelpCircle, MessageSquare, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import useAuthStore from '../store/authStore';
import useThemeStore from '../store/themeStore';
import { formatBytes } from '../utils/helpers';

function SettingsDropdown({ onClose }) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const storageUsed = user?.storageUsed || 0;
  const storageLimit = user?.storageLimit || 5368709120;
  const storagePercentage = (storageUsed / storageLimit) * 100;

  const handleThemeChange = (e) => {
    setTheme(e.target.value);
  };

  const handleNavigate = (path) => {
    navigate(path);
    onClose();
  };

  return (
    <div ref={dropdownRef} className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 animate-fadeIn">
      {/* Storage Section */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="mb-3">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {formatBytes(storageUsed)} used of {formatBytes(storageLimit)}
            </span>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              ({storagePercentage.toFixed(0)}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                storagePercentage > 90 ? 'bg-red-500' :
                storagePercentage > 75 ? 'bg-yellow-500' :
                'bg-blue-600'
              }`}
              style={{ width: `${Math.min(storagePercentage, 100)}%` }}
            ></div>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => handleNavigate('/dashboard/storage')}
            className="flex-1 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          >
            Manage
          </button>
          <button
            onClick={() => handleNavigate('/dashboard/storage')}
            className="flex-1 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          >
            Buy storage
          </button>
        </div>
      </div>

      {/* Theme Section */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-gray-900 dark:text-white">
            Theme
          </label>
          <div className="relative">
            <select
              value={theme}
              onChange={handleThemeChange}
              className="appearance-none bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-3 py-1.5 pr-8 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
          </div>
        </div>
        <label className="flex items-center space-x-2 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            disabled
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Always use dark theme for photos
          </span>
        </label>
      </div>

      {/* Menu Items */}
      <div className="py-2">
        <button
          onClick={() => handleNavigate('/dashboard/settings')}
          className="w-full flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Settings className="h-4 w-4 mr-3 text-gray-600 dark:text-gray-400" />
          Settings
        </button>
        <button
          onClick={() => window.open('https://support.microsoft.com/en-us/onedrive', '_blank')}
          className="w-full flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <HelpCircle className="h-4 w-4 mr-3 text-gray-600 dark:text-gray-400" />
          Help
        </button>
        <button
          onClick={() => window.open('https://github.com/anthropics/claude-code/issues', '_blank')}
          className="w-full flex items-center px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <MessageSquare className="h-4 w-4 mr-3 text-gray-600 dark:text-gray-400" />
          Submit feedback
        </button>
      </div>
    </div>
  );
}

export default SettingsDropdown;
