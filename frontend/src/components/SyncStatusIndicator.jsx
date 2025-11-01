import { CheckCircle2, RefreshCw, XCircle, AlertTriangle } from 'lucide-react';

function SyncStatusIndicator({ status, size = 'sm' }) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6',
  };

  const iconSize = sizeClasses[size] || sizeClasses.sm;

  if (!status || status === 'synced') {
    return (
      <CheckCircle2
        className={`${iconSize} text-green-500`}
        title="Synced"
      />
    );
  }

  if (status === 'syncing') {
    return (
      <RefreshCw
        className={`${iconSize} text-blue-500 animate-spin`}
        title="Syncing..."
      />
    );
  }

  if (status === 'failed') {
    return (
      <XCircle
        className={`${iconSize} text-red-500`}
        title="Sync failed"
      />
    );
  }

  if (status === 'conflict') {
    return (
      <AlertTriangle
        className={`${iconSize} text-yellow-500`}
        title="Sync conflict detected"
      />
    );
  }

  return null;
}

export default SyncStatusIndicator;
