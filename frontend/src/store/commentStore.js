import { create } from 'zustand';
import { commentAPI } from '../services/api';
import { toast } from 'react-toastify';

const useCommentStore = create((set, get) => ({
  comments: [],
  loading: false,
  selectedFile: null,

  // Fetch comments for a file
  fetchComments: async (fileId) => {
    set({ loading: true });
    try {
      const response = await commentAPI.getComments(fileId);
      set({ comments: response.data, loading: false });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to load comments');
      set({ loading: false });
    }
  },

  // Add a new comment
  addComment: async (fileId, content, parentComment = null, mentions = []) => {
    try {
      const response = await commentAPI.addComment(fileId, {
        content,
        parentComment,
        mentions
      });

      const newComment = response.data;

      // Add to comments list
      set((state) => ({
        comments: [newComment, ...state.comments]
      }));

      toast.success('Comment added');
      return newComment;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add comment');
      throw error;
    }
  },

  // Edit a comment
  editComment: async (commentId, content) => {
    try {
      const response = await commentAPI.editComment(commentId, { content });
      const updatedComment = response.data;

      set((state) => ({
        comments: state.comments.map((comment) =>
          comment._id === commentId ? updatedComment : comment
        )
      }));

      toast.success('Comment updated');
      return updatedComment;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update comment');
      throw error;
    }
  },

  // Delete a comment
  deleteComment: async (commentId) => {
    try {
      await commentAPI.deleteComment(commentId);

      set((state) => ({
        comments: state.comments.filter((comment) => comment._id !== commentId)
      }));

      toast.success('Comment deleted');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete comment');
      throw error;
    }
  },

  // Add comment from Socket.IO
  addCommentFromSocket: (comment) => {
    set((state) => {
      // Check if comment already exists
      const exists = state.comments.some((c) => c._id === comment._id);
      if (exists) return state;

      return {
        comments: [comment, ...state.comments]
      };
    });
  },

  // Update comment from Socket.IO
  updateCommentFromSocket: (comment) => {
    set((state) => ({
      comments: state.comments.map((c) =>
        c._id === comment._id ? comment : c
      )
    }));
  },

  // Set selected file
  setSelectedFile: (file) => {
    set({ selectedFile: file });
  },

  // Clear comments
  clearComments: () => {
    set({ comments: [], selectedFile: null });
  }
}));

export default useCommentStore;
