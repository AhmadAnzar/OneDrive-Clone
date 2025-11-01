import { useState, useEffect } from 'react';
import { X, History, RotateCcw, Download, Trash2, Clock, User, FileText, CheckCircle } from 'lucide-react';
import { versionAPI } from '../services/api';
import { formatBytes, formatRelativeTime } from '../utils/helpers';
import { toast } from 'react-toastify';

function VersionHistoryModal({ file, onClose, onVersionRestored }) {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoring, setRestoring] = useState(null);

  useEffect(() => {
    fetchVersions();
  }, [file._id]);

  const fetchVersions = async () => {
    try {
      setLoading(true);
      const response = await versionAPI.getVersions(file._id);
      setVersions(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load version history');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (versionId, versionNumber) => {
    if (!window.confirm(`Restore to version ${versionNumber}? This will create a new version.`)) {
      return;
    }

    try {
      setRestoring(versionId);
      await versionAPI.restoreVersion(versionId);
      toast.success(`Successfully restored to version ${versionNumber}`);
      await fetchVersions();
      if (onVersionRestored) {
        onVersionRestored();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to restore version');
    } finally {
      setRestoring(null);
    }
  };

  const handleDelete = async (versionId, versionNumber) => {
    if (!window.confirm(`Delete version ${versionNumber}? This action cannot be undone.`)) {
      return;
    }

    try {
      await versionAPI.deleteVersion(versionId);
      toast.success('Version deleted successfully');
      await fetchVersions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete version');
    }
  };

  const isCurrentVersion = (versionNumber) => {
    return versionNumber === file.currentVersion;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <History className="h-6 w-6 text-onedrive-blue" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Version History
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {file.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-onedrive-blue"></div>
            </div>
          ) : versions.length === 0 ? (
            <div className="text-center py-12">
              <History className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">No version history available</p>
            </div>
          ) : (
            <div className="space-y-4">
              {versions.map((version) => (
                <div
                  key={version._id}
                  className={`border rounded-lg p-4 transition-all ${
                    isCurrentVersion(version.versionNumber)
                      ? 'border-onedrive-blue bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Version number and current badge */}
                      <div className="flex items-center space-x-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          Version {version.versionNumber}
                        </h3>
                        {isCurrentVersion(version.versionNumber) && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-onedrive-blue text-white">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Current
                          </span>
                        )}
                      </div>

                      {/* Metadata */}
                      <div className="space-y-1.5 text-sm">
                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <User className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>
                            Uploaded by{' '}
                            <span className="font-medium">
                              {version.uploadedBy?.name || version.uploadedBy?.email || 'Unknown'}
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <Clock className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>{formatRelativeTime(version.createdAt)}</span>
                        </div>

                        <div className="flex items-center text-gray-600 dark:text-gray-400">
                          <FileText className="h-4 w-4 mr-2 flex-shrink-0" />
                          <span>{formatBytes(version.size)}</span>
                        </div>

                        {version.comment && (
                          <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-900 rounded text-gray-700 dark:text-gray-300 italic">
                            "{version.comment}"
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 ml-4">
                      {!isCurrentVersion(version.versionNumber) && (
                        <>
                          <button
                            onClick={() => handleRestore(version._id, version.versionNumber)}
                            disabled={restoring === version._id}
                            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Restore this version"
                          >
                            {restoring === version._id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-onedrive-blue"></div>
                            ) : (
                              <RotateCcw className="h-4 w-4 text-onedrive-blue" />
                            )}
                          </button>

                          <button
                            onClick={() => handleDelete(version._id, version.versionNumber)}
                            className="p-2 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            title="Delete this version"
                          >
                            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {versions.length} {versions.length === 1 ? 'version' : 'versions'} total
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default VersionHistoryModal;
