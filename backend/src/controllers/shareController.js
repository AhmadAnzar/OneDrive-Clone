import File from '../models/File.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import Activity from '../models/Activity.js';
import { v4 as uuidv4 } from 'uuid';

// @desc    Share file with users
// @route   POST /api/share/:id
// @access  Private
export const shareFile = async (req, res) => {
  try {
    const { emails, permission } = req.body;

    if (!emails || !Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({ message: 'Please provide user emails' });
    }

    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Find users by email
    const users = await User.find({ email: { $in: emails } });

    if (users.length === 0) {
      return res.status(404).json({ message: 'No valid users found' });
    }

    // Add shared users
    for (const user of users) {
      // Don't share with owner
      if (user._id.toString() === req.user._id.toString()) {
        continue;
      }

      // Check if already shared
      const alreadyShared = file.sharedWith.some(
        share => share.user.toString() === user._id.toString()
      );

      if (!alreadyShared) {
        file.sharedWith.push({
          user: user._id,
          permission: permission || 'view',
          sharedAt: new Date()
        });

        // Create notification
        const notification = await Notification.create({
          recipient: user._id,
          sender: req.user._id,
          type: 'file_shared',
          file: file._id,
          message: `${req.user.name} shared "${file.name}" with you`
        });

        // Emit real-time notification
        const io = req.app.get('io');
        const populatedNotification = await Notification.findById(notification._id)
          .populate('sender', 'name email avatar')
          .populate('file', 'name type');

        io.emit('notification', {
          userId: user._id.toString(),
          notification: populatedNotification
        });
      }
    }

    await file.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'share',
      targetFile: file._id,
      details: { fileName: file.name, sharedWith: users.map(u => u.email) }
    });

    const populatedFile = await File.findById(file._id)
      .populate('owner', 'name email avatar')
      .populate('sharedWith.user', 'name email avatar');

    res.json(populatedFile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Remove user from shared file
// @route   DELETE /api/share/:id/user/:userId
// @access  Private
export const removeShare = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    file.sharedWith = file.sharedWith.filter(
      share => share.user.toString() !== req.params.userId
    );

    await file.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'unshare',
      targetFile: file._id,
      targetUser: req.params.userId,
      details: { fileName: file.name }
    });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update permission for shared user
// @route   PUT /api/share/:id/user/:userId
// @access  Private
export const updatePermission = async (req, res) => {
  try {
    const { permission } = req.body;

    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const shareIndex = file.sharedWith.findIndex(
      share => share.user.toString() === req.params.userId
    );

    if (shareIndex === -1) {
      return res.status(404).json({ message: 'User not found in shared list' });
    }

    file.sharedWith[shareIndex].permission = permission;
    await file.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'update_permissions',
      targetFile: file._id,
      targetUser: req.params.userId,
      details: { fileName: file.name, newPermission: permission }
    });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create public link
// @route   POST /api/share/:id/public
// @access  Private
export const createPublicLink = async (req, res) => {
  try {
    const { permission, expiresIn } = req.body;

    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Generate unique token
    const token = uuidv4();

    // Calculate expiration if provided
    let expiresAt = null;
    if (expiresIn) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + parseInt(expiresIn));
    }

    file.publicLink = {
      enabled: true,
      token,
      permission: permission || 'view',
      expiresAt
    };

    await file.save();

    res.json({
      publicLink: `${process.env.CLIENT_URL}/public/${token}`,
      token,
      expiresAt
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Disable public link
// @route   DELETE /api/share/:id/public
// @access  Private
export const disablePublicLink = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    file.publicLink = {
      enabled: false,
      token: null,
      permission: 'view',
      expiresAt: null
    };

    await file.save();

    res.json({ message: 'Public link disabled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get files shared with me
// @route   GET /api/share/shared-with-me
// @access  Private
export const getSharedWithMe = async (req, res) => {
  try {
    const files = await File.find({
      'sharedWith.user': req.user._id,
      isDeleted: false
    })
      .populate('owner', 'name email avatar')
      .populate('sharedWith.user', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get files shared by me
// @route   GET /api/share/shared-by-me
// @access  Private
export const getSharedByMe = async (req, res) => {
  try {
    const files = await File.find({
      owner: req.user._id,
      'sharedWith.0': { $exists: true },
      isDeleted: false
    })
      .populate('owner', 'name email avatar')
      .populate('sharedWith.user', 'name email avatar')
      .sort({ createdAt: -1 });

    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
