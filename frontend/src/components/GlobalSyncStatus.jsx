import { useState, useEffect } from 'react';
import { Cloud, CloudOff, WifiOff, CheckCircle2, RefreshCw } from 'lucide-react';
import { getSocket } from '../services/socket';
import useFileStore from '../store/fileStore';

function GlobalSyncStatus() {
  const [isConnected, setIsConnected] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const { syncStatus } = useFileStore();

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleConnect = () => setIsConnected(true);
    const handleDisconnect = () => setIsConnected(false);

    setIsConnected(socket.connected);

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, []);

  useEffect(() => {
    // Check if any file is currently syncing
    const anySyncing = Object.values(syncStatus).some(status => status === 'syncing');
    setIsSyncing(anySyncing);
  }, [syncStatus]);

  const getStatusIcon = () => {
    if (!isConnected) {
      return <CloudOff className="h-4 w-4 text-red-500" />;
    }
    if (isSyncing) {
      return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
    }
    return <CheckCircle2 className="h-4 w-4 text-green-500" />;
  };

  const getStatusText = () => {
    if (!isConnected) return 'Offline';
    if (isSyncing) return 'Syncing...';
    return 'Synced';
  };

  const getStatusColor = () => {
    if (!isConnected) return 'text-red-600 dark:text-red-400';
    if (isSyncing) return 'text-blue-600 dark:text-blue-400';
    return 'text-green-600 dark:text-green-400';
  };

  return (
    <div className="flex items-center space-x-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-full">
      {getStatusIcon()}
      <span className={`text-xs font-medium ${getStatusColor()}`}>
        {getStatusText()}
      </span>
    </div>
  );
}

export default GlobalSyncStatus;
