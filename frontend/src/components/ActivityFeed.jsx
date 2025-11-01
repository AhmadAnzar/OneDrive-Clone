import {
  FileText,
  Folder,
  Upload,
  Download,
  Edit,
  Trash2,
  Share2,
  MessageSquare,
  RotateCcw,
  Star,
  Users,
  Lock,
  Eye
} from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';

function ActivityFeed({ activities, loading, showUser = true }) {
  const getActivityIcon = (action) => {
    switch (action) {
      case 'upload':
        return <Upload className="h-5 w-5 text-blue-500" />;
      case 'download':
        return <Download className="h-5 w-5 text-green-500" />;
      case 'create':
        return <Folder className="h-5 w-5 text-yellow-500" />;
      case 'update':
      case 'edit':
        return <Edit className="h-5 w-5 text-orange-500" />;
      case 'delete':
        return <Trash2 className="h-5 w-5 text-red-500" />;
      case 'restore':
        return <RotateCcw className="h-5 w-5 text-green-500" />;
      case 'share':
        return <Share2 className="h-5 w-5 text-indigo-500" />;
      case 'unshare':
        return <Users className="h-5 w-5 text-gray-500" />;
      case 'comment':
        return <MessageSquare className="h-5 w-5 text-purple-500" />;
      case 'star':
        return <Star className="h-5 w-5 text-yellow-500" />;
      case 'unstar':
        return <Star className="h-5 w-5 text-gray-400" />;
      case 'update_permissions':
        return <Lock className="h-5 w-5 text-indigo-500" />;
      case 'view':
        return <Eye className="h-5 w-5 text-gray-500" />;
      default:
        return <FileText className="h-5 w-5 text-gray-500" />;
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
        const sharedWith = details?.sharedWith?.join(', ') || 'someone';
        return `shared ${fileName} with ${sharedWith}`;
      case 'unshare':
        return `removed sharing for ${fileName}`;
      case 'comment':
        return `commented on ${fileName}`;
      case 'star':
        return `starred ${fileName}`;
      case 'unstar':
        return `unstarred ${fileName}`;
      case 'update_permissions':
        return `updated permissions for ${fileName} to ${details?.newPermission || 'unknown'}`;
      case 'view':
        return `viewed ${fileName}`;
      default:
        return `performed an action on ${fileName}`;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="spinner"></div>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4">
        <FileText className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
        <p className="text-gray-500 dark:text-gray-400 text-center">
          No activity yet
        </p>
        <p className="text-xs text-gray-400 dark:text-gray-500 text-center mt-1">
          Your file activity will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <div
          key={activity._id}
          className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
        >
          <div className="flex-shrink-0 mt-1">
            {getActivityIcon(activity.action)}
          </div>
          <div className="flex-1 min-w-0">
            {showUser && activity.user && (
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {activity.user.name}
              </p>
            )}
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {getActivityText(activity)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
              {formatRelativeTime(activity.createdAt)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ActivityFeed;
