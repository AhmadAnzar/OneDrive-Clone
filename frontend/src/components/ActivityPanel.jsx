import { X, FileText, Folder, Upload, Download, Edit, Trash2, Share2, MessageSquare, RotateCcw, Star } from 'lucide-react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';

function ActivityPanel({ isOpen, onClose, activities, loading }) {
  // Group activities by date
  const groupActivitiesByDate = (activities) => {
    const groups = {
      today: [],
      yesterday: [],
      older: {}
    };

    if (!activities || activities.length === 0) {
      return groups;
    }

    activities.forEach((activity) => {
      try {
        const activityDate = new Date(activity.createdAt);

        if (isToday(activityDate)) {
          groups.today.push(activity);
        } else if (isYesterday(activityDate)) {
          groups.yesterday.push(activity);
        } else {
          const dateKey = format(activityDate, 'MMMM d, yyyy');
          if (!groups.older[dateKey]) {
            groups.older[dateKey] = [];
          }
          groups.older[dateKey].push(activity);
        }
      } catch (error) {
        console.error('Error processing activity date:', error, activity);
      }
    });

    return groups;
  };

  const getActivityIcon = (action) => {
    switch (action) {
      case 'upload':
        return <Upload className="h-4 w-4 text-blue-500" />;
      case 'download':
        return <Download className="h-4 w-4 text-green-500" />;
      case 'create':
        return <Folder className="h-4 w-4 text-yellow-500" />;
      case 'update':
      case 'edit':
        return <Edit className="h-4 w-4 text-orange-500" />;
      case 'delete':
        return <Trash2 className="h-4 w-4 text-red-500" />;
      case 'restore':
        return <RotateCcw className="h-4 w-4 text-green-500" />;
      case 'share':
        return <Share2 className="h-4 w-4 text-indigo-500" />;
      case 'comment':
        return <MessageSquare className="h-4 w-4 text-purple-500" />;
      case 'star':
        return <Star className="h-4 w-4 text-yellow-500 fill-current" />;
      case 'unstar':
        return <Star className="h-4 w-4 text-gray-400" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActivityText = (activity) => {
    const { action, details } = activity;
    const fileName = details?.fileName || 'a file';

    switch (action) {
      case 'upload':
        return `uploaded ${fileName}`;
      case 'download':
        return `downloaded ${fileName}`;
      case 'create':
        return `created ${fileName}`;
      case 'update':
      case 'edit':
        return `edited ${fileName}`;
      case 'delete':
        return `deleted ${fileName}`;
      case 'restore':
        return `restored ${fileName}`;
      case 'share':
        return `shared ${fileName}`;
      case 'unshare':
        return `unshared ${fileName}`;
      case 'comment':
        return `commented on ${fileName}`;
      case 'star':
        return `starred ${fileName}`;
      case 'unstar':
        return `unstarred ${fileName}`;
      default:
        return `performed an action on ${fileName}`;
    }
  };

  const renderActivityItem = (activity) => (
    <div
      key={activity._id}
      className="flex items-start space-x-3 py-2 px-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg transition-colors"
    >
      <div className="flex-shrink-0 mt-0.5">
        {getActivityIcon(activity.action)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900 dark:text-white">
          {getActivityText(activity)}
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {format(new Date(activity.createdAt), 'h:mm a')}
        </p>
      </div>
    </div>
  );

  const groupedActivities = groupActivitiesByDate(activities);

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Panel */}
      <div
        className={`fixed top-[180px] right-0 h-[calc(100vh-180px)] w-80 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Activity
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="h-[calc(100vh-240px)] overflow-y-auto p-4">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="spinner"></div>
            </div>
          ) : activities.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No activity yet</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Your file activity will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Today */}
              {groupedActivities.today.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Today
                  </h3>
                  <div className="space-y-1">
                    {groupedActivities.today.map(renderActivityItem)}
                  </div>
                </div>
              )}

              {/* Yesterday */}
              {groupedActivities.yesterday.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    Yesterday
                  </h3>
                  <div className="space-y-1">
                    {groupedActivities.yesterday.map(renderActivityItem)}
                  </div>
                </div>
              )}

              {/* Older dates */}
              {Object.keys(groupedActivities.older).map((dateKey) => (
                <div key={dateKey}>
                  <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                    {dateKey}
                  </h3>
                  <div className="space-y-1">
                    {groupedActivities.older[dateKey].map(renderActivityItem)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default ActivityPanel;
