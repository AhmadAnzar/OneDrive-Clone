import { NavLink } from 'react-router-dom';
import { Cloud, Home, Users, Clock, Star, Trash2, Plus, Menu, X } from 'lucide-react';
import { useState } from 'react';
import useAuthStore from '../store/authStore';
import { formatBytes } from '../utils/helpers';

function Sidebar() {
  const { user } = useAuthStore();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'My files', end: true },
    { to: '/dashboard/shared', icon: Users, label: 'Shared' },
    { to: '/dashboard/recent', icon: Clock, label: 'Recent' },
    { to: '/dashboard/starred', icon: Star, label: 'Starred' },
    { to: '/dashboard/trash', icon: Trash2, label: 'Recycle bin' },
  ];

  const storagePercentage = user ? (user.storageUsed / user.storageLimit) * 100 : 0;

  return (
    <div className={`bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      {/* Header with logo and collapse button */}
      <div className="h-12 flex items-center justify-between px-4 border-b border-gray-200 dark:border-gray-700">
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
        <div className="p-4">
          <button className="w-full bg-onedrive-blue hover:bg-onedrive-darkBlue text-white rounded-md px-4 py-2.5 flex items-center justify-center space-x-2 transition-colors shadow-sm">
            <Plus className="h-5 w-5" />
            <span className="font-medium">New</span>
          </button>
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
