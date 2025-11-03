import { useEffect } from 'react';

function Photos() {
  useEffect(() => {
    document.title = 'Photos - OneDrive';
  }, []);

  return (
    <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-950">
      <div className="text-center bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12">
        <div className="text-6xl mb-4">📷</div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Photos
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Coming soon...
        </p>
      </div>
    </div>
  );
}

export default Photos;
