
# Notifications and Activity Feed - Required Fixes

## Critical Fixes (Must Do First)

### Fix #1: Backend - Enable Real-Time Notification Emission

**File:** `/backend/src/controllers/shareController.js`

**Current Code (Line 55):**
```javascript
await Notification.create({
  recipient: user._id,
  sender: req.user._id,
  type: 'file_shared',
  file: file._id,
  message: `${req.user.name} shared "${file.name}" with you`
});
```

**Fixed Code:**
```javascript
const notification = await Notification.create({
  recipient: user._id,
  sender: req.user._id,
  type: 'file_shared',
  file: file._id,
  message: `${req.user.name} shared "${file.name}" with you`
});

// Emit real-time notification
const io = req.app.get('io');
if (io) {
  const recipientSocket = Array.from(io.sockets.sockets.values()).find(
    socket => socket.userId === user._id.toString()
  );
  if (recipientSocket) {
    io.to(recipientSocket.id).emit('notification', notification);
  }
}
```

---

**File:** `/backend/src/controllers/commentController.js`

**Current Code (Lines 108-147):**
```javascript
// Notify file owner if commenter is not the owner
if (!isOwner) {
  await Notification.create({
    recipient: file.owner._id,
    sender: req.user._id,
    type: 'comment_added',
    file: file._id,
    comment: comment._id,
    message: `${req.user.name} commented on "${file.name}"`
  });
}

// Notify parent comment author if it's a reply
if (parentComment) {
  const parent = await Comment.findById(parentComment);
  if (parent && parent.user.toString() !== req.user._id.toString()) {
    await Notification.create({
      recipient: parent.user,
      sender: req.user._id,
      type: 'comment_reply',
      file: file._id,
      comment: comment._id,
      message: `${req.user.name} replied to your comment on "${file.name}"`
    });
  }
}

// Notify mentioned users
if (mentions && mentions.length > 0) {
  for (const userId of mentions) {
    if (userId !== req.user._id.toString()) {
      await Notification.create({
        recipient: userId,
        sender: req.user._id,
        type: 'mention',
        file: file._id,
        comment: comment._id,
        message: `${req.user.name} mentioned you in a comment on "${file.name}"`
      });
    }
  }
}
```

**Fixed Code:**
```javascript
const io = req.app.get('io');

// Helper function to emit notifications
const emitNotif = async (recipientId, notif) => {
  if (io) {
    const recipientSocket = Array.from(io.sockets.sockets.values()).find(
      socket => socket.userId === recipientId.toString()
    );
    if (recipientSocket) {
      io.to(recipientSocket.id).emit('notification', notif);
    }
  }
};

// Notify file owner if commenter is not the owner
if (!isOwner) {
  const notif = await Notification.create({
    recipient: file.owner._id,
    sender: req.user._id,
    type: 'comment_added',
    file: file._id,
    comment: comment._id,
    message: `${req.user.name} commented on "${file.name}"`
  });
  await emitNotif(file.owner._id, notif);
}

// Notify parent comment author if it's a reply
if (parentComment) {
  const parent = await Comment.findById(parentComment);
  if (parent && parent.user.toString() !== req.user._id.toString()) {
    const notif = await Notification.create({
      recipient: parent.user,
      sender: req.user._id,
      type: 'comment_reply',
      file: file._id,
      comment: comment._id,
      message: `${req.user.name} replied to your comment on "${file.name}"`
    });
    await emitNotif(parent.user, notif);
  }
}

// Notify mentioned users
if (mentions && mentions.length > 0) {
  for (const userId of mentions) {
    if (userId !== req.user._id.toString()) {
      const notif = await Notification.create({
        recipient: userId,
        sender: req.user._id,
        type: 'mention',
        file: file._id,
        comment: comment._id,
        message: `${req.user.name} mentioned you in a comment on "${file.name}"`
      });
      await emitNotif(userId, notif);
    }
  }
}
```

---

### Fix #2: Frontend - Add onClick Handler to Bell Icon

**File:** `/frontend/src/components/Header.jsx`

**Current Code (Lines 111-118):**
```javascript
<button className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
  <Bell className="h-5 w-5 text-gray-600 dark:text-gray-400" />
  {unreadCount > 0 && (
    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
      {unreadCount}
    </span>
  )}
</button>
```

**Fixed Code:**
```javascript
<button 
  onClick={() => setShowNotifications(!showNotifications)}
  className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
  title="View notifications"
>
  <Bell className="h-5 w-5 text-gray-600 dark:text-gray-400" />
  {unreadCount > 0 && (
    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
      {unreadCount}
    </span>
  )}
</button>
```

Also add state at the top:
```javascript
const [showNotifications, setShowNotifications] = useState(false);
```

And add the notification panel rendering after the user menu:
```javascript
{showNotifications && (
  <NotificationPanel onClose={() => setShowNotifications(false)} />
)}
```

---

### Fix #3: Frontend - Create NotificationPanel Component

**New File:** `/frontend/src/components/NotificationPanel.jsx`

```javascript
import { useState } from 'react';
import { useNotifications } from '../hooks/useNotifications';
import { X, Trash2, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationPanel({ onClose }) {
  const { notifications, markAsRead, markAllAsRead, deleteNotification } = useNotifications();

  const getNotificationIcon = (type) => {
    const icons = {
      file_shared: '📤',
      file_updated: '📝',
      comment_added: '💬',
      comment_reply: '↩️',
      mention: '@',
      permission_changed: '🔐',
      storage_warning: '⚠️',
      file_restored: '✅'
    };
    return icons[type] || '📢';
  };

  return (
    <div className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-2xl border border-gray-200 dark:border-gray-700 z-50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
        >
          <X className="h-5 w-5 text-gray-500" />
        </button>
      </div>

      {/* Notifications List */}
      <div className="max-h-96 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
            <p className="text-sm">No notifications</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                  !notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">
                        {getNotificationIcon(notification.type)}
                      </span>
                      <p className="text-sm text-gray-900 dark:text-gray-100 font-medium break-words">
                        {notification.message}
                      </p>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {!notification.isRead && (
                      <button
                        onClick={() => markAsRead(notification._id)}
                        className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900 rounded transition-colors"
                        title="Mark as read"
                      >
                        <CheckCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(notification._id)}
                      className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={markAllAsRead}
            className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 py-2 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
          >
            Mark all as read
          </button>
        </div>
      )}
    </div>
  );
}
```

---

### Fix #4: Frontend - Create Activity Hook

**New File:** `/frontend/src/hooks/useActivity.js`

```javascript
import { useState, useEffect } from 'react';
import { activityAPI } from '../services/api';

export const useActivity = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchActivities = async (params = {}) => {
    setLoading(true);
    try {
      const response = await activityAPI.getActivities(params);
      setActivities(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch activities');
      console.error('Failed to fetch activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFileActivities = async (fileId) => {
    setLoading(true);
    try {
      const response = await activityAPI.getFileActivities(fileId);
      setActivities(response.data);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch activities');
      console.error('Failed to fetch file activities:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  return {
    activities,
    loading,
    error,
    fetchActivities,
    fetchFileActivities,
  };
};
```

---

### Fix #5: Frontend - Create ActivityFeed Component

**New File:** `/frontend/src/components/ActivityFeed.jsx`

```javascript
import { useActivity } from '../hooks/useActivity';
import { formatDistanceToNow } from 'date-fns';
import { Activity as ActivityIcon, Copy, Download, Share2, MessageSquare, Trash2, RotateCcw, Star } from 'lucide-react';

export default function ActivityFeed({ fileId = null, limit = 20 }) {
  const { activities, loading, fetchActivities, fetchFileActivities } = useActivity();

  const getActionIcon = (action) => {
    const icons = {
      upload: '📤',
      download: '⬇️',
      delete: '🗑️',
      restore: '↩️',
      rename: '✏️',
      move: '➡️',
      share: '👥',
      unshare: '🚫',
      comment: '💬',
      version_restore: '🔙',
      star: '⭐',
      unstar: '☆',
      create_folder: '📁',
      update_permissions: '🔐'
    };
    return icons[action] || '📝';
  };

  const getActionDescription = (activity) => {
    const actionDescriptions = {
      upload: `uploaded ${activity.details?.fileName || 'a file'}`,
      download: `downloaded ${activity.details?.fileName || 'a file'}`,
      delete: `deleted ${activity.details?.fileName || 'a file'}`,
      restore: `restored ${activity.details?.fileName || 'a file'}`,
      rename: `renamed file to ${activity.details?.newName || activity.details?.fileName}`,
      move: `moved ${activity.details?.fileName || 'a file'}`,
      share: `shared ${activity.details?.fileName || 'a file'}`,
      unshare: `unshared ${activity.details?.fileName || 'a file'}`,
      comment: `commented on ${activity.details?.fileName || 'a file'}`,
      version_restore: `restored a version of ${activity.details?.fileName || 'a file'}`,
      star: `starred ${activity.details?.fileName || 'a file'}`,
      unstar: `unstarred ${activity.details?.fileName || 'a file'}`,
      create_folder: `created folder ${activity.details?.folderName || 'a folder'}`,
      update_permissions: `updated permissions on ${activity.details?.fileName || 'a file'}`
    };
    return actionDescriptions[activity.action] || activity.action;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="spinner"></div>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center">
        <ActivityIcon className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
        <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
          No activities yet
        </p>
        <p className="text-gray-400 dark:text-gray-500 text-sm mt-1">
          Your activities will appear here
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {activities.slice(0, limit).map((activity) => (
        <div
          key={activity._id}
          className="p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          <div className="flex items-start gap-3">
            <span className="text-xl flex-shrink-0">
              {getActionIcon(activity.action)}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {activity.user?.name} {getActionDescription(activity)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {formatDistanceToNow(new Date(activity.createdAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
```

---

### Fix #6: Frontend - Create Activity Page

**New File:** `/frontend/src/pages/Activity.jsx`

```javascript
import { useEffect } from 'react';
import { useActivity } from '../hooks/useActivity';
import ActivityFeed from '../components/ActivityFeed';
import CommandBar from '../components/CommandBar';
import { Activity as ActivityIcon } from 'lucide-react';

export default function Activity() {
  const { activities, loading, fetchActivities } = useActivity();

  useEffect(() => {
    fetchActivities();
  }, []);

  return (
    <div className="flex flex-col h-full">
      <CommandBar showBreadcrumb={false} showActions={false} />

      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white flex items-center">
          <ActivityIcon className="h-6 w-6 mr-2 text-onedrive-blue" />
          Activity Log
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="spinner"></div>
          </div>
        ) : (
          <ActivityFeed limit={50} />
        )}
      </div>
    </div>
  );
}
```

---

### Fix #7: Frontend - Update Header Imports and Add NotificationPanel

**File:** `/frontend/src/components/Header.jsx`

Add import at top:
```javascript
import NotificationPanel from './NotificationPanel';
```

Add state:
```javascript
const [showNotifications, setShowNotifications] = useState(false);
```

Update bell button and add panel rendering (see Fix #2 above).

---

### Fix #8: Backend - Add Missing Activity Logging

**File:** `/backend/src/controllers/commentController.js`

After line 220 in deleteComment function, add:
```javascript
// Log activity
await Activity.create({
  user: req.user._id,
  action: 'comment',
  targetFile: comment.file,
  details: { fileName: 'Comment deleted' }
});
```

---

### Fix #9: Backend - Improve Notification Preferences (Optional but Recommended)

**File:** `/backend/src/models/User.js`

Add to User schema:
```javascript
notificationPreferences: {
  email: { type: Boolean, default: true },
  push: { type: Boolean, default: false },
  fileActivity: { type: Boolean, default: true },
  shareActivity: { type: Boolean, default: true },
  commentActivity: { type: Boolean, default: true },
  mentionActivity: { type: Boolean, default: true }
}
```

---

### Fix #10: Frontend - Connect Settings to Backend (Optional but Recommended)

**File:** `/frontend/src/pages/Settings.jsx`

Update to persist settings:
```javascript
import { useEffect } from 'react';
import { authAPI } from '../services/api';

function Settings() {
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState({...});

  useEffect(() => {
    // Load user's notification preferences
    if (user?.notificationPreferences) {
      setNotifications(user.notificationPreferences);
    }
  }, [user]);

  const handleNotificationChange = async (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    
    try {
      await authAPI.updateProfile({ 
        notificationPreferences: updated 
      });
      toast.success('Notification settings updated');
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  // ... rest of component
}
```

---

## Summary of Required Changes

| Priority | Type | File | Change |
|----------|------|------|--------|
| 1 | Backend Fix | shareController.js | Add emitNotification() calls |
| 1 | Backend Fix | commentController.js | Add emitNotification() calls |
| 1 | Frontend Fix | Header.jsx | Add onClick handler to bell |
| 1 | Frontend Create | NotificationPanel.jsx | New component |
| 1 | Frontend Create | useActivity.js | New hook |
| 1 | Frontend Create | ActivityFeed.jsx | New component |
| 1 | Frontend Create | Activity.jsx | New page |
| 2 | Frontend Fix | Settings.jsx | Connect to backend |
| 2 | Backend Add | User.js | Add notificationPreferences |
| 3 | Backend Fix | commentController.js | Add activity for deletion |

**Estimated Effort:**
- Critical fixes: 4-6 hours
- Complete implementation: 12-16 hours

