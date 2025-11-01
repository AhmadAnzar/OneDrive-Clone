import { Upload, Download, CheckCircle } from 'lucide-react';
import useFileStore from '../store/fileStore';

function UploadProgressBar() {
  const { uploadProgress, downloadProgress } = useFileStore();
  const uploads = Object.entries(uploadProgress);
  const downloads = Object.entries(downloadProgress);

  const totalItems = uploads.length + downloads.length;

  if (totalItems === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-6 w-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {uploads.length > 0 && downloads.length > 0 ? (
            <Upload className="h-5 w-5 text-onedrive-blue" />
          ) : uploads.length > 0 ? (
            <Upload className="h-5 w-5 text-onedrive-blue" />
          ) : (
            <Download className="h-5 w-5 text-green-600" />
          )}
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
            {totalItems} {totalItems === 1 ? 'file' : 'files'} in progress
          </h3>
        </div>
      </div>

      {/* Progress items */}
      <div className="max-h-80 overflow-y-auto">
        {/* Upload items */}
        {uploads.map(([fileId, progress]) => {
          // Extract filename from fileId (format: filename + timestamp)
          const fileName = fileId.replace(/\d+$/, '');
          const isComplete = progress === 100;

          return (
            <div
              key={fileId}
              className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2 flex-1 min-w-0 mr-2">
                  <Upload className="h-4 w-4 text-onedrive-blue flex-shrink-0" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate" title={fileName}>
                    {fileName}
                  </p>
                </div>
                {isComplete && (
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                )}
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isComplete ? 'bg-green-500' : 'bg-onedrive-blue'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Progress percentage */}
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {isComplete ? 'Complete' : `${progress}%`}
                </span>
              </div>
            </div>
          );
        })}

        {/* Download items */}
        {downloads.map(([downloadId, { name, progress }]) => {
          const isComplete = progress === 100;

          return (
            <div
              key={downloadId}
              className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2 flex-1 min-w-0 mr-2">
                  <Download className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate" title={name}>
                    {name}
                  </p>
                </div>
                {isComplete && (
                  <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                )}
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    isComplete ? 'bg-green-500' : 'bg-green-600'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Progress percentage */}
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {isComplete ? 'Complete' : `${progress}%`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default UploadProgressBar;
