import { useState, useEffect } from 'react';
import { Search, X, SlidersHorizontal, ArrowUpDown, Image, FileText, Video, Clock } from 'lucide-react';

function SearchBar({ onSearchChange, onFilterChange, onSortChange }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [showFilters, setShowFilters] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (onSearchChange) {
        onSearchChange(searchQuery);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, onSearchChange]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    if (onFilterChange) {
      onFilterChange(filter);
    }
  };

  const handleSortChange = (newSortBy) => {
    let newSortOrder = sortOrder;

    // If clicking the same sort option, toggle order
    if (newSortBy === sortBy) {
      newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
      setSortOrder(newSortOrder);
    } else {
      setSortBy(newSortBy);
      // Default to descending for date, ascending for name
      newSortOrder = newSortBy === 'name' ? 'asc' : 'desc';
      setSortOrder(newSortOrder);
    }

    if (onSortChange) {
      onSortChange({ sortBy: newSortBy, sortOrder: newSortOrder });
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    if (onSearchChange) {
      onSearchChange('');
    }
  };

  const filters = [
    { id: 'all', label: 'All Files', icon: null },
    { id: 'recent', label: 'Recent', icon: Clock },
    { id: 'image', label: 'Photos', icon: Image },
    { id: 'document', label: 'Documents', icon: FileText },
    { id: 'video', label: 'Videos', icon: Video },
  ];

  const sortOptions = [
    { id: 'date', label: 'Date Modified' },
    { id: 'name', label: 'Name' },
    { id: 'size', label: 'Size' },
  ];

  return (
    <div className="space-y-3">
      {/* Search and Action Bar */}
      <div className="flex items-center space-x-3">
        {/* Search Input */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search files and folders..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-onedrive-blue dark:bg-gray-700 dark:text-white"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-full transition-colors"
            >
              <X className="h-4 w-4 text-gray-500" />
            </button>
          )}
        </div>

        {/* Filter Toggle Button */}
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-2.5 rounded-lg border transition-colors flex items-center space-x-2 ${
            showFilters
              ? 'bg-onedrive-blue text-white border-onedrive-blue'
              : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600'
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" />
          <span className="hidden sm:inline">Filters</span>
        </button>

        {/* Sort Dropdown */}
        <div className="relative group">
          <button className="px-4 py-2.5 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors flex items-center space-x-2">
            <ArrowUpDown className="h-5 w-5" />
            <span className="hidden sm:inline">Sort</span>
          </button>

          {/* Sort Dropdown Menu */}
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
            {sortOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => handleSortChange(option.id)}
                className={`w-full px-4 py-2.5 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center justify-between ${
                  sortBy === option.id ? 'text-onedrive-blue font-medium' : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <span>{option.label}</span>
                {sortBy === option.id && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Pills (shown when filters are toggled) */}
      {showFilters && (
        <div className="flex flex-wrap gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
          {filters.map((filter) => {
            const Icon = filter.icon;
            return (
              <button
                key={filter.id}
                onClick={() => handleFilterChange(filter.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center space-x-2 ${
                  activeFilter === filter.id
                    ? 'bg-onedrive-blue text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {Icon && <Icon className="h-4 w-4" />}
                <span>{filter.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Search/Filter Indicators */}
      {(searchQuery || activeFilter !== 'all') && (
        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <span>Active filters:</span>
          {searchQuery && (
            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
              Search: "{searchQuery}"
            </span>
          )}
          {activeFilter !== 'all' && (
            <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded">
              Type: {filters.find(f => f.id === activeFilter)?.label}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
