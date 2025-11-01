import { Upload, FolderPlus, Grid3x3, List, SortAsc, SortDesc, ClipboardList, Check, FolderUp } from 'lucide-react';
import { ChevronRight, Home } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import useFileStore from '../store/fileStore';
import { fileAPI } from '../services/api';

function CommandBar({ onActivityClick, showBreadcrumb = true, showActions = true }) {
  const navigate = useNavigate();
  const { folderId } = useParams();
  const { viewMode, setViewMode, sortBy, setSortBy, sortOrder, setSortOrder } = useFileStore();
  const [breadcrumbs, setBreadcrumbs] = useState([
    { id: null, name: 'My files', path: '/dashboard' }
  ]);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const sortMenuRef = useRef(null);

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
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      {/* Breadcrumb */}
      {showBreadcrumb && (
        <div className="px-6 py-2.5 flex items-center space-x-1 text-sm border-b border-gray-200 dark:border-gray-700">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id || 'root'} className="flex items-center">
              {index === 0 && <Home className="h-4 w-4 mr-1.5 text-gray-500 dark:text-gray-400" />}
              <button
                onClick={() => navigate(crumb.path)}
                className={`px-1 py-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                  index === breadcrumbs.length - 1
                    ? 'text-gray-900 dark:text-white font-semibold'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                {crumb.name}
              </button>
              {index < breadcrumbs.length - 1 && (
                <ChevronRight className="h-4 w-4 mx-0.5 text-gray-400" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Command bar */}
      <div className="px-6 py-3 flex items-center justify-between space-x-4">
        {/* Left side - Empty space (New button moved to breadcrumb) */}
        <div></div>

        {/* Right side - View controls */}
        <div className="flex items-center space-x-3">
          {/* View mode toggle */}
          <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 rounded-md p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-gray-700 text-onedrive-blue shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              title="Grid view"
            >
              <Grid3x3 className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-gray-700 text-onedrive-blue shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
              title="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          {/* Sort button with dropdown */}
          <div className="relative" ref={sortMenuRef}>
            <button
              onClick={() => setShowSortMenu(!showSortMenu)}
              className={`inline-flex items-center px-3 py-1.5 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                showSortMenu ? 'bg-gray-100 dark:bg-gray-800' : ''
              }`}
            >
              {sortOrder === 'asc' ? (
                <SortAsc className="h-4 w-4 mr-1.5" />
              ) : (
                <SortDesc className="h-4 w-4 mr-1.5" />
              )}
              Sort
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

          {/* Separator */}
          {onActivityClick && (
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
          )}

          {/* Activity button */}
          {onActivityClick && (
            <button
              onClick={onActivityClick}
              className="inline-flex items-center px-3 py-1.5 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <ClipboardList className="h-4 w-4 mr-1.5" />
              Activity
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandBar;
