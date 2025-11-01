import { formatDistanceToNow, format } from 'date-fns';

export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const formatDate = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM dd, yyyy');
};

export const formatDateTime = (date) => {
  if (!date) return '';
  return format(new Date(date), 'MMM dd, yyyy HH:mm');
};

export const formatRelativeTime = (date) => {
  if (!date) return '';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const getFileIcon = (mimeType) => {
  if (!mimeType) return 'File';

  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType.startsWith('video/')) return 'Video';
  if (mimeType.startsWith('audio/')) return 'Music';
  if (mimeType.startsWith('text/')) return 'FileText';
  if (mimeType.includes('pdf')) return 'FileText';
  if (mimeType.includes('word')) return 'FileText';
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) return 'FileSpreadsheet';
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) return 'Presentation';
  if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return 'Archive';

  return 'File';
};

export const getFileTypeColor = (mimeType) => {
  if (!mimeType) return 'bg-gray-100 text-gray-800';

  if (mimeType.startsWith('image/')) return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
  if (mimeType.startsWith('video/')) return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
  if (mimeType.startsWith('audio/')) return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200';
  if (mimeType.startsWith('text/') || mimeType.includes('pdf') || mimeType.includes('word')) {
    return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
  }
  if (mimeType.includes('excel') || mimeType.includes('spreadsheet')) {
    return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
  }
  if (mimeType.includes('powerpoint') || mimeType.includes('presentation')) {
    return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
  }

  return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
};

export const isImageFile = (mimeType) => {
  return mimeType?.startsWith('image/');
};

export const isVideoFile = (mimeType) => {
  return mimeType?.startsWith('video/');
};

export const isAudioFile = (mimeType) => {
  return mimeType?.startsWith('audio/');
};

export const isPDFFile = (mimeType) => {
  return mimeType?.includes('pdf');
};

export const isTextFile = (mimeType) => {
  return mimeType?.startsWith('text/');
};

export const canPreview = (mimeType) => {
  return isImageFile(mimeType) || isVideoFile(mimeType) || isAudioFile(mimeType) || isPDFFile(mimeType) || isTextFile(mimeType);
};

export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
