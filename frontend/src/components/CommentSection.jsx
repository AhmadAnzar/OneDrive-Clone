import { useEffect, useState } from 'react';
import { MessageSquare, Edit2, Trash2, Reply } from 'lucide-react';
import useCommentStore from '../store/commentStore';
import useAuthStore from '../store/authStore';
import AddCommentForm from './AddCommentForm';
import { formatRelativeTime } from '../utils/helpers';
import { getSocket } from '../services/socket';

function CommentSection({ fileId }) {
  const { user } = useAuthStore();
  const {
    comments,
    loading,
    fetchComments,
    addComment,
    editComment,
    deleteComment,
    addCommentFromSocket,
    updateCommentFromSocket
  } = useCommentStore();

  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [replyingToId, setReplyingToId] = useState(null);

  useEffect(() => {
    if (fileId) {
      fetchComments(fileId);
    }

    // Listen for real-time comment updates
    const socket = getSocket();
    if (socket) {
      socket.on('comment_added', (data) => {
        if (data.fileId === fileId) {
          addCommentFromSocket(data.comment);
        }
      });

      socket.on('comment_updated', (data) => {
        if (data.fileId === fileId) {
          updateCommentFromSocket(data.comment);
        }
      });
    }

    return () => {
      if (socket) {
        socket.off('comment_added');
        socket.off('comment_updated');
      }
    };
  }, [fileId]);

  const handleAddComment = async (content, parentComment = null) => {
    await addComment(fileId, content, parentComment);
  };

  const handleEdit = (comment) => {
    setEditingCommentId(comment._id);
    setEditContent(comment.content);
  };

  const handleSaveEdit = async (commentId) => {
    if (editContent.trim()) {
      await editComment(commentId, editContent);
      setEditingCommentId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditContent('');
  };

  const handleDelete = async (commentId) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      await deleteComment(commentId);
    }
  };

  const handleReply = (commentId) => {
    setReplyingToId(replyingToId === commentId ? null : commentId);
  };

  // Organize comments into threads
  const topLevelComments = comments.filter((c) => !c.parentComment);
  const commentReplies = comments.filter((c) => c.parentComment);

  const getReplies = (commentId) => {
    return commentReplies.filter((c) => c.parentComment === commentId);
  };

  const renderComment = (comment, isReply = false) => {
    const isAuthor = user?._id === comment.user?._id;
    const isEditing = editingCommentId === comment._id;
    const replies = getReplies(comment._id);

    return (
      <div key={comment._id} className={`${isReply ? 'ml-12' : ''}`}>
        <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50">
          <div className="flex-shrink-0">
            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center">
              <span className="text-xs font-medium text-white">
                {comment.user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {comment.user?.name}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatRelativeTime(comment.createdAt)}
              </span>
              {comment.isEdited && (
                <span className="text-xs text-gray-400 dark:text-gray-500">(edited)</span>
              )}
            </div>

            {isEditing ? (
              <div className="mt-2 space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                  rows={2}
                />
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleSaveEdit(comment._id)}
                    className="px-3 py-1 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="px-3 py-1 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                  {comment.content}
                </p>

                <div className="mt-2 flex items-center space-x-4">
                  <button
                    onClick={() => handleReply(comment._id)}
                    className="text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center space-x-1"
                  >
                    <Reply className="h-3 w-3" />
                    <span>Reply</span>
                  </button>

                  {isAuthor && (
                    <>
                      <button
                        onClick={() => handleEdit(comment)}
                        className="text-xs text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center space-x-1"
                      >
                        <Edit2 className="h-3 w-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(comment._id)}
                        className="text-xs text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 flex items-center space-x-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Reply form */}
        {replyingToId === comment._id && (
          <div className="ml-12 mt-2">
            <AddCommentForm
              fileId={fileId}
              parentComment={comment._id}
              onSubmit={handleAddComment}
              onCancel={() => setReplyingToId(null)}
            />
          </div>
        )}

        {/* Render replies */}
        {replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {replies.map((reply) => renderComment(reply, true))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
          <MessageSquare className="h-5 w-5" />
          <span>Comments ({comments.length})</span>
        </h3>
      </div>

      {/* Add comment form */}
      <AddCommentForm fileId={fileId} onSubmit={handleAddComment} />

      {/* Comments list */}
      {comments.length === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400">No comments yet</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            Be the first to comment
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {topLevelComments.map((comment) => renderComment(comment))}
        </div>
      )}
    </div>
  );
}

export default CommentSection;
