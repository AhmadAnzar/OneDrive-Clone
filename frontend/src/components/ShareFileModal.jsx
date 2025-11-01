import { useState, useEffect } from 'react';
import { X, Search, UserPlus, Users, Link as LinkIcon, Copy, Check, Trash2 } from 'lucide-react';
import { authAPI, shareAPI } from '../services/api';
import { toast } from 'react-toastify';

function ShareFileModal({ file, onClose, onShared }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [permission, setPermission] = useState('view');
  const [sharing, setSharing] = useState(false);
  const [activeTab, setActiveTab] = useState('users'); // 'users' or 'link'
  const [publicLink, setPublicLink] = useState(file?.publicLink || null);
  const [linkPermission, setLinkPermission] = useState('view');
  const [linkExpiry, setLinkExpiry] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.length >= 2) {
        searchUsers();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const searchUsers = async () => {
    try {
      setSearching(true);
      const response = await authAPI.searchUsers(searchQuery);
      setSearchResults(response.data);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setSearching(false);
    }
  };

  const handleAddUser = (user) => {
    if (!selectedUsers.find(u => u._id === user._id)) {
      setSelectedUsers([...selectedUsers, user]);
    }
    setSearchQuery('');
    setSearchResults([]);
  };

  const handleRemoveUser = (userId) => {
    setSelectedUsers(selectedUsers.filter(u => u._id !== userId));
  };

  const handleShare = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Please select at least one user to share with');
      return;
    }

    try {
      setSharing(true);
      const emails = selectedUsers.map(u => u.email);
      await shareAPI.shareFile(file._id, { emails, permission });
      toast.success(`Shared "${file.name}" with ${selectedUsers.length} user(s)`);
      if (onShared) onShared();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to share file');
    } finally {
      setSharing(false);
    }
  };

  const handleCreatePublicLink = async () => {
    try {
      const response = await shareAPI.createPublicLink(file._id, {
        permission: linkPermission,
        expiresIn: linkExpiry || null
      });
      setPublicLink({
        enabled: true,
        token: response.data.token,
        publicLink: response.data.publicLink
      });
      toast.success('Public link created successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create public link');
    }
  };

  const handleDisablePublicLink = async () => {
    try {
      await shareAPI.disablePublicLink(file._id);
      setPublicLink(null);
      toast.success('Public link disabled');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to disable public link');
    }
  };

  const handleCopyLink = () => {
    if (publicLink?.publicLink) {
      navigator.clipboard.writeText(publicLink.publicLink);
      setCopied(true);
      toast.success('Link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRemoveSharedUser = async (userId) => {
    try {
      await shareAPI.removeShare(file._id, userId);
      toast.success('User access revoked');
      if (onShared) onShared();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove user');
    }
  };

  const handleUpdatePermission = async (userId, newPermission) => {
    try {
      await shareAPI.updatePermission(file._id, userId, { permission: newPermission });
      toast.success('Permission updated');
      if (onShared) onShared();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update permission');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Users className="h-6 w-6 text-onedrive-blue" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Share File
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

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'users'
                ? 'text-onedrive-blue border-b-2 border-onedrive-blue'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <Users className="h-4 w-4 inline mr-2" />
            Share with Users
          </button>
          <button
            onClick={() => setActiveTab('link')}
            className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === 'link'
                ? 'text-onedrive-blue border-b-2 border-onedrive-blue'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <LinkIcon className="h-4 w-4 inline mr-2" />
            Get Link
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'users' ? (
            <>
              {/* User Search */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Add people
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by name or email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-onedrive-blue dark:bg-gray-700 dark:text-white"
                  />
                </div>

                {/* Search Results */}
                {searchResults.length > 0 && (
                  <div className="mt-2 border border-gray-200 dark:border-gray-700 rounded-md max-h-40 overflow-y-auto">
                    {searchResults.map((user) => (
                      <button
                        key={user._id}
                        onClick={() => handleAddUser(user)}
                        className="w-full flex items-center px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                        </div>
                        <UserPlus className="h-5 w-5 text-onedrive-blue" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Selected Users */}
              {selectedUsers.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Will be shared with
                  </label>
                  <div className="space-y-2">
                    {selectedUsers.map((user) => (
                      <div
                        key={user._id}
                        className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-md"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{user.email}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveUser(user._id)}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded transition-colors"
                        >
                          <X className="h-4 w-4 text-gray-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Permission Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Permission
                </label>
                <select
                  value={permission}
                  onChange={(e) => setPermission(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-onedrive-blue dark:bg-gray-700 dark:text-white"
                >
                  <option value="view">Can view</option>
                  <option value="edit">Can edit</option>
                  <option value="comment">Can comment</option>
                </select>
              </div>

              {/* Current Shared Users */}
              {file.sharedWith && file.sharedWith.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    People with access
                  </label>
                  <div className="space-y-2">
                    {file.sharedWith.map((share) => (
                      <div
                        key={share.user._id}
                        className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-600 rounded-md"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {share.user.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{share.user.email}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <select
                            value={share.permission}
                            onChange={(e) => handleUpdatePermission(share.user._id, e.target.value)}
                            className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md dark:bg-gray-700 dark:text-white"
                          >
                            <option value="view">Can view</option>
                            <option value="edit">Can edit</option>
                            <option value="comment">Can comment</option>
                          </select>
                          <button
                            onClick={() => handleRemoveSharedUser(share.user._id)}
                            className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                          >
                            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Public Link Tab */}
              {publicLink && publicLink.enabled ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Public Link
                    </label>
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={publicLink.publicLink || ''}
                        readOnly
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 dark:text-white"
                      />
                      <button
                        onClick={handleCopyLink}
                        className="px-4 py-2 bg-onedrive-blue text-white rounded-md hover:bg-onedrive-darkBlue transition-colors"
                      >
                        {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleDisablePublicLink}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                  >
                    Disable Public Link
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Anyone with the link can access this file
                  </p>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Link Permission
                    </label>
                    <select
                      value={linkPermission}
                      onChange={(e) => setLinkPermission(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-onedrive-blue dark:bg-gray-700 dark:text-white"
                    >
                      <option value="view">Can view</option>
                      <option value="edit">Can edit</option>
                      <option value="comment">Can comment</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Expiration (optional)
                    </label>
                    <select
                      value={linkExpiry}
                      onChange={(e) => setLinkExpiry(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-onedrive-blue dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Never</option>
                      <option value="1">1 day</option>
                      <option value="7">7 days</option>
                      <option value="30">30 days</option>
                    </select>
                  </div>

                  <button
                    onClick={handleCreatePublicLink}
                    className="w-full px-4 py-2 bg-onedrive-blue text-white rounded-md hover:bg-onedrive-darkBlue transition-colors"
                  >
                    Create Public Link
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {activeTab === 'users' && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleShare}
              disabled={sharing || selectedUsers.length === 0}
              className="px-4 py-2 bg-onedrive-blue text-white rounded-md hover:bg-onedrive-darkBlue transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sharing ? 'Sharing...' : 'Share'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ShareFileModal;
