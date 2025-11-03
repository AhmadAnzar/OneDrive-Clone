import { useEffect } from 'react';
import { useActivity } from '../hooks/useActivity';
import ActivityFeed from '../components/ActivityFeed';
import { Activity as ActivityIcon, ChevronLeft, ChevronRight } from 'lucide-react';

function Activity() {
  const { activities, loading, pagination, fetchActivities } = useActivity();

  useEffect(() => {
    document.title = 'Activity - OneDrive';
  }, []);

  const handlePreviousPage = () => {
    if (pagination.page > 1) {
      fetchActivities(pagination.page - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination.page < pagination.totalPages) {
      fetchActivities(pagination.page + 1);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-6 py-4">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center">
          <ActivityIcon className="h-6 w-6 mr-2 text-blue-600" />
          Activity
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Track all your file activities and changes
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <ActivityFeed activities={activities} loading={loading} showUser={false} />
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && !loading && (
            <div className="flex items-center justify-between mt-6 px-4">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Page {pagination.page} of {pagination.totalPages} ({pagination.totalActivities} total activities)
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handlePreviousPage}
                  disabled={pagination.page === 1}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={pagination.page === pagination.totalPages}
                  className="p-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Activity;
