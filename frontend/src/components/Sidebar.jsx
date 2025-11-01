import { NavLink } from 'react-router-dom';
import { Cloud, Home, Users, Clock, Star, Trash2 } from 'lucide-react';
import useAuthStore from '../store/authStore';
import { formatBytes } from '../utils/helpers';

function Sidebar() {
  const { user } = useAuthStore();

  const navItems = [
    { to: '/dashboard', icon: Home, label: 'My Files', end: true },
    { to: '/dashboard/shared', icon: Users, label: 'Shared' },
    { to: '/dashboard/recent', icon: Clock, label: 'Recent' },
    { to: '/dashboard/starred', icon: Star, label: 'Starred' },
    { to: '/dashboard/trash', icon: Trash2, label: 'Trash' },
  ];

  const storagePercentage = user ? (user.storageUsed / user.storageLimit) * 100 : 0;

  return (
    <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <Cloud className="h-8 w-8 text-primary-600" />
          <span className="text-xl font-bold text-gray-900 dark:text-white">
            Cloud Storage
          </span>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center px-3 py-2 rounded-lg transition-colors ${
                isActive
                  ? 'bg-primary-50 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`
            }
          >
            <item.icon className="h-5 w-5 mr-3" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {user && (
        <div className="p-4 m-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Storage
          </div>
          <div className="w-full bg-gray-300 dark:bg-gray-600 rounded-full h-2 mb-2">
            <div
              className="bg-primary-600 h-2 rounded-full"
              style={{ width: `${Math.min(storagePercentage, 100)}%` }}
            ></div>
          </div>
          <div className="text-xs text-gray-600 dark:text-gray-400">
            {formatBytes(user.storageUsed)} of {formatBytes(user.storageLimit)} used
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
