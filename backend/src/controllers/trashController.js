import File from '../models/File.js';
import FileVersion from '../models/FileVersion.js';
import Activity from '../models/Activity.js';
import User from '../models/User.js';
import { deleteFile as deleteFileUtil } from '../utils/fileUtils.js';
import fs from 'fs';

// Helper function to recursively restore folder children
const restoreChildren = async (parentId) => {
  const children = await File.find({
    parent: parentId,
    isDeleted: true
  });

  for (const child of children) {
    child.isDeleted = false;
    child.deletedAt = null;
    await child.save();

    // If child is a folder, recursively restore its children
    if (child.type === 'folder') {
      await restoreChildren(child._id);
    }
  }
};

// Helper function to recursively delete folder children permanently
const permanentlyDeleteChildren = async (parentId) => {
  const children = await File.find({
    parent: parentId,
    isDeleted: true
  });

  let totalSize = 0;

  for (const child of children) {
    // If child is a folder, recursively delete its children first
    if (child.type === 'folder') {
      totalSize += await permanentlyDeleteChildren(child._id);
    } else if (child.type === 'file' && child.path) {
      // Delete physical file
      deleteFileUtil(child.path);

      // Delete all versions
      const versions = await FileVersion.find({ file: child._id });
      for (const version of versions) {
        if (version.path) {
          deleteFileUtil(version.path);
        }
      }
      await FileVersion.deleteMany({ file: child._id });

      totalSize += child.size;
    }

    // Delete file/folder record
    await File.deleteOne({ _id: child._id });
  }

  return totalSize;
};

// @desc    Get all trashed files
// @route   GET /api/trash
// @access  Private
export const getTrashedFiles = async (req, res) => {
  try {
    const files = await File.find({
      owner: req.user._id,
      isDeleted: true
    })
      .populate('owner', 'name email avatar')
      .sort({ deletedAt: -1 });

    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Restore file from trash
// @route   PUT /api/trash/:id/restore
// @access  Private
export const restoreFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: true
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found in trash' });
    }

    file.isDeleted = false;
    file.deletedAt = null;
    await file.save();

    // If it's a folder, recursively restore all children
    if (file.type === 'folder') {
      await restoreChildren(file._id);
    }

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'restore',
      targetFile: file._id,
      details: { fileName: file.name }
    });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Permanently delete file
// @route   DELETE /api/trash/:id
// @access  Private
export const permanentlyDeleteFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: true
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found in trash' });
    }

    let totalSize = 0;

    // If it's a folder, recursively delete all children
    if (file.type === 'folder') {
      totalSize += await permanentlyDeleteChildren(file._id);
    } else if (file.type === 'file' && file.path) {
      // Delete physical file
      deleteFileUtil(file.path);

      // Delete all versions
      const versions = await FileVersion.find({ file: file._id });
      for (const version of versions) {
        if (version.path) {
          deleteFileUtil(version.path);
        }
      }
      await FileVersion.deleteMany({ file: file._id });

      totalSize += file.size;
    }

    // Delete file/folder record
    await File.deleteOne({ _id: file._id });

    // Update user storage if any storage was used
    if (totalSize > 0) {
      const user = await User.findById(req.user._id);
      user.storageUsed = Math.max(0, user.storageUsed - totalSize);
      await user.save();
    }

    res.json({ message: 'File permanently deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Empty trash (delete all)
// @route   DELETE /api/trash
// @access  Private
export const emptyTrash = async (req, res) => {
  try {
    // Only get top-level trashed items (not children of trashed folders)
    // to avoid double-processing
    const files = await File.find({
      owner: req.user._id,
      isDeleted: true
    });

    let totalSize = 0;

    for (const file of files) {
      if (file.type === 'folder') {
        // Recursively delete children
        totalSize += await permanentlyDeleteChildren(file._id);
      } else if (file.type === 'file' && file.path) {
        deleteFileUtil(file.path);

        // Delete all versions
        const versions = await FileVersion.find({ file: file._id });
        for (const version of versions) {
          if (version.path) {
            deleteFileUtil(version.path);
          }
        }
        await FileVersion.deleteMany({ file: file._id });

        totalSize += file.size;
      }

      await File.deleteOne({ _id: file._id });
    }

    // Update user storage
    if (totalSize > 0) {
      const user = await User.findById(req.user._id);
      user.storageUsed = Math.max(0, user.storageUsed - totalSize);
      await user.save();
    }

    res.json({ message: `Trash emptied. ${files.length} items deleted permanently.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
