import { HardDrive, File, Folder, Image, Video, Music, FileText, Archive } from 'lucide-react';
import useAuthStore from '../store/authStore';

function Storage() {
  const { user } = useAuthStore();

  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const storageUsed = user?.storageUsed || 0;
  const storageLimit = user?.storageLimit || 10737418240; // 10GB default
  const storagePercentage = (storageUsed / storageLimit) * 100;

  // Mock data for file type breakdown (in a real app, this would come from the backend)
  const fileTypeBreakdown = [
    { type: 'Documents', icon: FileText, size: storageUsed * 0.3, color: 'bg-blue-500' },
    { type: 'Images', icon: Image, size: storageUsed * 0.25, color: 'bg-green-500' },
    { type: 'Videos', icon: Video, size: storageUsed * 0.2, color: 'bg-purple-500' },
    { type: 'Audio', icon: Music, size: storageUsed * 0.15, color: 'bg-yellow-500' },
    { type: 'Archives', icon: Archive, size: storageUsed * 0.05, color: 'bg-red-500' },
    { type: 'Others', icon: File, size: storageUsed * 0.05, color: 'bg-gray-500' }
  ];

  return (
    <div className="h-full overflow-y-auto bg-gray-50 dark:bg-gray-950">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Storage Info</h1>

      {/* Storage Overview */}
      <div className="card">
        <div className="flex items-center mb-6">
          <HardDrive className="h-6 w-6 text-primary-600 mr-3" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Storage Overview</h2>
        </div>

        <div className="space-y-4">
          {/* Storage Bar */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {formatBytes(storageUsed)} of {formatBytes(storageLimit)} used
              </span>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {storagePercentage.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 dark:bg-gray-700">
              <div
                className={`h-4 rounded-full transition-all ${
                  storagePercentage > 90 ? 'bg-red-600' :
                  storagePercentage > 75 ? 'bg-yellow-600' :
                  'bg-primary-600'
                }`}
                style={{ width: `${Math.min(storagePercentage, 100)}%` }}
              ></div>
            </div>
          </div>

          {/* Available Space */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Used Space</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatBytes(storageUsed)}</p>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Available Space</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatBytes(storageLimit - storageUsed)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* File Type Breakdown */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">Storage by File Type</h2>

        <div className="space-y-4">
          {fileTypeBreakdown.map((item, index) => {
            const Icon = item.icon;
            const percentage = (item.size / storageUsed) * 100 || 0;

            return (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-lg ${item.color} bg-opacity-10 mr-3`}>
                      <Icon className={`h-5 w-5 ${item.color.replace('bg-', 'text-')}`} />
                    </div>
                    <span className="font-medium text-gray-900 dark:text-white">{item.type}</span>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{formatBytes(item.size)}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                  <div
                    className={`h-2 rounded-full ${item.color}`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Storage Tips */}
      <div className="card bg-primary-50 dark:bg-primary-900 dark:bg-opacity-20">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Storage Tips</h2>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Empty your trash to free up space permanently</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Compress large files before uploading to save space</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Remove duplicate files and old versions you no longer need</span>
          </li>
          <li className="flex items-start">
            <span className="mr-2">•</span>
            <span>Consider upgrading your storage plan if you're running low on space</span>
          </li>
        </ul>
        <button className="mt-4 btn-primary">
          Upgrade Storage
        </button>
      </div>
      </div>
    </div>
  );
}

export default Storage;
