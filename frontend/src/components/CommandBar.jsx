import { Upload, FolderPlus, Grid3x3, List, SortAsc } from 'lucide-react';
import { ChevronRight, Home } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import useFileStore from '../store/fileStore';

function CommandBar({ onCreateFolder, onUpload, showBreadcrumb = true }) {
  const navigate = useNavigate();
  const { folderId } = useParams();
  const { viewMode, setViewMode } = useFileStore();

  // Mock breadcrumb data - in a real app, this would come from the backend
  const breadcrumbs = [
    { id: null, name: 'My files', path: '/dashboard' },
  ];

  if (folderId) {
    breadcrumbs.push({ id: folderId, name: 'Current Folder', path: `/dashboard/folder/${folderId}` });
  }

  return (
    <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
      {/* Breadcrumb */}
      {showBreadcrumb && (
        <div className="px-6 py-3 flex items-center space-x-1 text-sm">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.id || 'root'} className="flex items-center">
              {index === 0 && <Home className="h-4 w-4 mr-1 text-gray-500 dark:text-gray-400" />}
              <button
                onClick={() => navigate(crumb.path)}
                className={`${
                  index === breadcrumbs.length - 1
                    ? 'text-gray-900 dark:text-white font-medium'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                } transition-colors`}
              >
                {crumb.name}
              </button>
              {index < breadcrumbs.length - 1 && (
                <ChevronRight className="h-4 w-4 mx-1 text-gray-400" />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Command bar */}
      <div className="px-6 py-3 flex items-center justify-between space-x-4">
        {/* Left side - Actions */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onUpload}
            className="inline-flex items-center px-4 py-2 bg-onedrive-blue hover:bg-onedrive-darkBlue text-white text-sm font-medium rounded-md transition-colors shadow-sm"
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </button>

          <button
            onClick={onCreateFolder}
            className="inline-flex items-center px-4 py-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-md border border-gray-300 dark:border-gray-600 transition-colors"
          >
            <FolderPlus className="h-4 w-4 mr-2" />
            New folder
          </button>
        </div>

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

          {/* Sort button */}
          <button className="inline-flex items-center px-3 py-1.5 text-gray-700 dark:text-gray-300 text-sm font-medium rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <SortAsc className="h-4 w-4 mr-1.5" />
            Sort
          </button>
        </div>
      </div>
    </div>
  );
}

export default CommandBar;
