import { Check, ChevronRight } from 'lucide-react';
import {
  ArrowSortDown20Regular,
  ChevronDown20Regular,
  TextAlignLeft20Regular,
  PanelRight20Regular,
  Grid20Regular
} from '@fluentui/react-icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import useFileStore from '../store/fileStore';
import useThemeStore from '../store/themeStore';
import { fileAPI } from '../services/api';

function CommandBar({ onActivityClick, showBreadcrumb = true, showActions = true }) {
  const navigate = useNavigate();
  const { folderId } = useParams();
  const { theme } = useThemeStore();
  const { viewMode, setViewMode, sortBy, setSortBy, sortOrder, setSortOrder } = useFileStore();
  const [breadcrumbs, setBreadcrumbs] = useState([
    { id: null, name: 'My files', path: '/dashboard' }
  ]);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const sortMenuRef = useRef(null);

  // Theme colors
  const colors = {
    background: theme === 'dark' ? '#1a1a1a' : '#f5f5f5'
  };

  useEffect(() => {
    const fetchBreadcrumbs = async () => {
      if (folderId) {
        try {
          const response = await fileAPI.getBreadcrumbs(folderId);
          const folderPath = response.data.map(folder => ({
            id: folder.id,
            name: folder.name,
            path: `/dashboard/folder/${folder.id}`
          }));

          setBreadcrumbs([
            { id: null, name: 'My files', path: '/dashboard' },
            ...folderPath
          ]);
        } catch (error) {
          console.error('Failed to fetch breadcrumbs:', error);
          setBreadcrumbs([
            { id: null, name: 'My files', path: '/dashboard' }
          ]);
        }
      } else {
        setBreadcrumbs([
          { id: null, name: 'My files', path: '/dashboard' }
        ]);
      }
    };

    fetchBreadcrumbs();
  }, [folderId]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(event.target)) {
        setShowSortMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ backgroundColor: colors.background }}>
      {/* Combined Breadcrumb and Command bar on one line */}
      <div className="px-6 py-2.5 flex items-center justify-between space-x-4">
        {/* Left side - Breadcrumb with My files */}
        {showBreadcrumb && (
          <div className="flex items-center space-x-1 text-[13px]">
            {breadcrumbs.map((crumb, index) => (
              <div key={crumb.id || 'root'} className="flex items-center">
                <button
                  onClick={() => navigate(crumb.path)}
                  className={`px-2 py-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ${
                    index === breadcrumbs.length - 1
                      ? 'text-gray-900 dark:text-white font-semibold'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {crumb.name}
                </button>
                {index < breadcrumbs.length - 1 && (
                  <ChevronRight className="h-3.5 w-3.5 mx-0.5 text-gray-400" />
                )}
              </div>
            ))}
          </div>
        )}

        {/* Right side - View controls */}
        <div className="flex items-center gap-4 text-gray-700 dark:text-gray-300 text-[13px]">
          {/* Sort */}
          <div className="relative" ref={sortMenuRef}>
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className={`flex items-center gap-1 hover:text-black dark:hover:text-white cursor-pointer px-2 py-1 rounded transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 group ${
                showSortMenu ? 'bg-gray-200 dark:bg-gray-700' : ''
              }`}
            >
              <ArrowSortDown20Regular className="group-hover:text-onedrive-blue transition-colors text-[18px]" />
              <span className="text-[13px]">Sort</span>
              <ChevronDown20Regular className="text-gray-500 group-hover:text-onedrive-blue transition-colors text-[16px]" />
            </button>

            {/* Sort dropdown menu */}
            {showSortMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 py-2">
                <button
                  onClick={() => setSortBy('name')}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span>Name</span>
                  {sortBy === 'name' && <Check className="h-4 w-4 text-onedrive-blue" />}
                </button>
                <button
                  onClick={() => setSortBy('modified')}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span>Modified</span>
                  {sortBy === 'modified' && <Check className="h-4 w-4 text-onedrive-blue" />}
                </button>
                <button
                  onClick={() => setSortBy('size')}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span>File size</span>
                  {sortBy === 'size' && <Check className="h-4 w-4 text-onedrive-blue" />}
                </button>

                {/* Divider */}
                <div className="h-px bg-gray-200 dark:bg-gray-700 my-2"></div>

                <button
                  onClick={() => setSortOrder('asc')}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span>Ascending</span>
                  {sortOrder === 'asc' && <Check className="h-4 w-4 text-onedrive-blue" />}
                </button>
                <button
                  onClick={() => setSortOrder('desc')}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span>Descending</span>
                  {sortOrder === 'desc' && <Check className="h-4 w-4 text-onedrive-blue" />}
                </button>
              </div>
            )}
          </div>

          {/* View */}
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="flex items-center gap-1 hover:text-black dark:hover:text-white cursor-pointer px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors group"
            title={`Switch to ${viewMode === 'grid' ? 'list' : 'grid'} view`}
          >
            {viewMode === 'grid' ? <Grid20Regular className="group-hover:text-onedrive-blue transition-colors text-[18px]" /> : <TextAlignLeft20Regular className="group-hover:text-onedrive-blue transition-colors text-[18px]" />}
            <ChevronDown20Regular className="text-gray-500 group-hover:text-onedrive-blue transition-colors text-[16px]" />
          </button>

          {/* Details */}
          {onActivityClick && (
            <button
              onClick={onActivityClick}
              className="flex items-center gap-1 hover:text-black dark:hover:text-white cursor-pointer px-2 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 transition-colors group"
            >
              <PanelRight20Regular className="group-hover:text-onedrive-blue transition-colors text-[18px]" />
              <span className="text-[13px]">Details</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandBar;
