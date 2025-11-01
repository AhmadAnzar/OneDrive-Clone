import { useState } from 'react';
import { X } from 'lucide-react';
import useFileStore from '../store/fileStore';
import { toast } from 'react-toastify';

function CreateFolderModal({ parent, onClose, onSuccess }) {
  const [folderName, setFolderName] = useState('');
  const [loading, setLoading] = useState(false);
  const { createFolder } = useFileStore();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!folderName.trim()) {
      toast.error('Please enter a folder name');
      return;
    }

    setLoading(true);
    const result = await createFolder(folderName, parent || null);
    setLoading(false);

    if (result.success) {
      toast.success('Folder created successfully');
      onSuccess();
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Create New Folder
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-4">
            <label
              htmlFor="folderName"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Folder Name
            </label>
            <input
              type="text"
              id="folderName"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              className="input-field"
              placeholder="Enter folder name"
              autoFocus
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateFolderModal;
