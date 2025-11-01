import { Grid3x3, List, SortAsc } from 'lucide-react';
import useFileStore from '../store/fileStore';

function Toolbar() {
  const { viewMode, setViewMode, sortBy, setSortBy } = useFileStore();

  return (
    <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-2">
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setViewMode('grid')}
          className={`p-2 rounded ${
            viewMode === 'grid'
              ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
          title="Grid view"
        >
          <Grid3x3 className="h-5 w-5" />
        </button>
        <button
          onClick={() => setViewMode('list')}
          className={`p-2 rounded ${
            viewMode === 'list'
              ? 'bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300'
              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
          }`}
          title="List view"
        >
          <List className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center space-x-2">
        <SortAsc className="h-5 w-5 text-gray-600 dark:text-gray-400" />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-transparent border-none text-sm text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
        >
          <option value="name">Name</option>
          <option value="date">Date modified</option>
          <option value="size">Size</option>
          <option value="type">Type</option>
        </select>
      </div>
    </div>
  );
}

export default Toolbar;
