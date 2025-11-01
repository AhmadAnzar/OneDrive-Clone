import { useState } from 'react';
import { AlertTriangle, X, Check } from 'lucide-react';
import { formatRelativeTime } from '../utils/helpers';

function ConflictResolutionModal({ file, conflictData, onResolve, onClose }) {
  const [selectedVersion, setSelectedVersion] = useState('server');

  const handleResolve = () => {
    onResolve(selectedVersion);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-6 w-6 text-yellow-500" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Sync Conflict Detected
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-4">
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            This file has been modified by another user while you were editing it.
            Please choose which version to keep:
          </p>

          <div className="space-y-4">
            {/* Server version */}
            <div
              onClick={() => setSelectedVersion('server')}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                selectedVersion === 'server'
                  ? 'border-onedrive-blue bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <span>Server Version</span>
                    {selectedVersion === 'server' && (
                      <Check className="h-5 w-5 text-onedrive-blue" />
                    )}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Modified by {conflictData?.serverVersion?.modifiedBy || 'another user'}
                    {' '}{formatRelativeTime(conflictData?.serverVersion?.modifiedAt || new Date())}
                  </p>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                <p className="font-medium">File name: {conflictData?.serverVersion?.name || file?.name}</p>
                <p>Size: {conflictData?.serverVersion?.size || 'Unknown'}</p>
              </div>
            </div>

            {/* Local version */}
            <div
              onClick={() => setSelectedVersion('local')}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                selectedVersion === 'local'
                  ? 'border-onedrive-blue bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <span>Your Version</span>
                    {selectedVersion === 'local' && (
                      <Check className="h-5 w-5 text-onedrive-blue" />
                    )}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Your local changes
                  </p>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                <p className="font-medium">File name: {file?.name}</p>
                <p>Your current version</p>
              </div>
            </div>

            {/* Keep both option */}
            <div
              onClick={() => setSelectedVersion('both')}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                selectedVersion === 'both'
                  ? 'border-onedrive-blue bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                    <span>Keep Both</span>
                    {selectedVersion === 'both' && (
                      <Check className="h-5 w-5 text-onedrive-blue" />
                    )}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Rename your version to "{file?.name} (conflict copy)"
                  </p>
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                <p>Both versions will be saved</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleResolve}
            className="px-4 py-2 bg-onedrive-blue hover:bg-onedrive-darkBlue text-white rounded-md transition-colors"
          >
            Resolve Conflict
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConflictResolutionModal;
