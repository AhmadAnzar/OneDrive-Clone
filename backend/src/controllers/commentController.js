import Comment from '../models/Comment.js';
import File from '../models/File.js';
import Notification from '../models/Notification.js';
import Activity from '../models/Activity.js';

// @desc    Get comments for a file
// @route   GET /api/comments/:fileId
// @access  Private
export const getComments = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.fileId,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check access permission
    const hasAccess =
      file.owner.toString() === req.user._id.toString() ||
      file.sharedWith.some(share => share.user.toString() === req.user._id.toString());

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const comments = await Comment.find({
      file: req.params.fileId,
      isDeleted: false
    })
      .populate('user', 'name email avatar')
      .populate('mentions', 'name email')
      .populate({
        path: 'parentComment',
        populate: { path: 'user', select: 'name email avatar' }
      })
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to file
// @route   POST /api/comments/:fileId
// @access  Private
export const addComment = async (req, res) => {
  try {
    const { content, parentComment, mentions } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const file = await File.findOne({
      _id: req.params.fileId,
      isDeleted: false
    }).populate('owner', 'name email');

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check comment permission
    const isOwner = file.owner._id.toString() === req.user._id.toString();
    const hasCommentPermission = file.sharedWith.some(
      share =>
        share.user.toString() === req.user._id.toString() &&
        (share.permission === 'edit' || share.permission === 'comment')
    );

    if (!isOwner && !hasCommentPermission) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Verify parent comment if provided
    if (parentComment) {
      const parent = await Comment.findOne({
        _id: parentComment,
        file: req.params.fileId,
        isDeleted: false
      });
      if (!parent) {
        return res.status(404).json({ message: 'Parent comment not found' });
      }
    }

    // Create comment
    const comment = await Comment.create({
      file: req.params.fileId,
      user: req.user._id,
      content,
      parentComment: parentComment || null,
      mentions: mentions || []
    });

    // Populate comment before sending
    const populatedComment = await Comment.findById(comment._id)
      .populate('user', 'name email avatar')
      .populate('mentions', 'name email');

    // Get Socket.IO instance for real-time notifications
    const io = req.app.get('io');

    // Create notifications
    // Notify file owner if commenter is not the owner
    if (!isOwner) {
      const notification = await Notification.create({
        recipient: file.owner._id,
        sender: req.user._id,
        type: 'comment_added',
        file: file._id,
        comment: comment._id,
        message: `${req.user.name} commented on "${file.name}"`
      });

      // Emit real-time notification
      const populatedNotif = await Notification.findById(notification._id)
        .populate('sender', 'name email avatar')
        .populate('file', 'name type');

      io.emit('notification', {
        userId: file.owner._id.toString(),
        notification: populatedNotif
      });
    }

    // Notify parent comment author if it's a reply
    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (parent && parent.user.toString() !== req.user._id.toString()) {
        const notification = await Notification.create({
          recipient: parent.user,
          sender: req.user._id,
          type: 'comment_reply',
          file: file._id,
          comment: comment._id,
          message: `${req.user.name} replied to your comment on "${file.name}"`
        });

        // Emit real-time notification
        const populatedNotif = await Notification.findById(notification._id)
          .populate('sender', 'name email avatar')
          .populate('file', 'name type');

        io.emit('notification', {
          userId: parent.user.toString(),
          notification: populatedNotif
        });
      }
    }

    // Notify mentioned users
    if (mentions && mentions.length > 0) {
      for (const userId of mentions) {
        if (userId !== req.user._id.toString()) {
          const notification = await Notification.create({
            recipient: userId,
            sender: req.user._id,
            type: 'mention',
            file: file._id,
            comment: comment._id,
            message: `${req.user.name} mentioned you in a comment on "${file.name}"`
          });

          // Emit real-time notification
          const populatedNotif = await Notification.findById(notification._id)
            .populate('sender', 'name email avatar')
            .populate('file', 'name type');

          io.emit('notification', {
            userId: userId.toString(),
            notification: populatedNotif
          });
        }
      }
    }

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'comment',
      targetFile: file._id,
      details: { fileName: file.name }
    });

    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
export const updateComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const comment = await Comment.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user is the comment author
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    comment.content = content;
    comment.isEdited = true;
    await comment.save();

    const populatedComment = await Comment.findById(comment._id)
      .populate('user', 'name email avatar')
      .populate('mentions', 'name email');

    res.json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findOne({
      _id: req.params.id,
      isDeleted: false
    });

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Check if user is the comment author
    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    comment.isDeleted = true;
    await comment.save();

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
