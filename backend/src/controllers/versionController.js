import File from '../models/File.js';
import FileVersion from '../models/FileVersion.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import { deleteFile as deleteFileUtil } from '../utils/fileUtils.js';
import fs from 'fs';

// @desc    Get file versions
// @route   GET /api/versions/:fileId
// @access  Private
export const getVersions = async (req, res) => {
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

    const versions = await FileVersion.find({ file: req.params.fileId })
      .populate('uploadedBy', 'name email avatar')
      .sort({ versionNumber: -1 });

    res.json(versions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload new version
// @route   POST /api/versions/:fileId
// @access  Private
export const uploadVersion = async (req, res) => {
  try {
    const uploadedFile = req.file;
    const { comment } = req.body;

    if (!uploadedFile) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const file = await File.findOne({
      _id: req.params.fileId,
      isDeleted: false
    });

    if (!file) {
      deleteFileUtil(uploadedFile.path);
      return res.status(404).json({ message: 'File not found' });
    }

    // Check edit permission
    const isOwner = file.owner.toString() === req.user._id.toString();
    const hasEditPermission = file.sharedWith.some(
      share =>
        share.user.toString() === req.user._id.toString() &&
        share.permission === 'edit'
    );

    if (!isOwner && !hasEditPermission) {
      deleteFileUtil(uploadedFile.path);
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check storage limit
    const user = await User.findById(req.user._id);
    const additionalSize = uploadedFile.size - file.size;

    if (user.storageUsed + additionalSize > user.storageLimit) {
      deleteFileUtil(uploadedFile.path);
      return res.status(400).json({ message: 'Storage limit exceeded' });
    }

    // Create new version
    const newVersionNumber = file.currentVersion + 1;
    const version = await FileVersion.create({
      file: file._id,
      versionNumber: newVersionNumber,
      name: uploadedFile.originalname,
      path: uploadedFile.path,
      size: uploadedFile.size,
      mimeType: uploadedFile.mimetype,
      uploadedBy: req.user._id,
      comment
    });

    // Update file
    const oldPath = file.path;
    const oldSize = file.size;

    file.path = uploadedFile.path;
    file.size = uploadedFile.size;
    file.mimeType = uploadedFile.mimetype;
    file.currentVersion = newVersionNumber;
    file.versions.push(version._id);
    await file.save();

    // Update user storage
    user.storageUsed += additionalSize;
    await user.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'upload',
      targetFile: file._id,
      details: { fileName: file.name, versionNumber: newVersionNumber }
    });

    const populatedVersion = await FileVersion.findById(version._id)
      .populate('uploadedBy', 'name email avatar');

    res.status(201).json(populatedVersion);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Restore version
// @route   POST /api/versions/:versionId/restore
// @access  Private
export const restoreVersion = async (req, res) => {
  try {
    const version = await FileVersion.findById(req.params.versionId);

    if (!version) {
      return res.status(404).json({ message: 'Version not found' });
    }

    const file = await File.findById(version.file);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if user is owner
    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if version file exists
    if (!fs.existsSync(version.path)) {
      return res.status(404).json({ message: 'Version file not found on server' });
    }

    // Update user storage
    const user = await User.findById(req.user._id);
    const sizeDiff = version.size - file.size;

    if (user.storageUsed + sizeDiff > user.storageLimit) {
      return res.status(400).json({ message: 'Storage limit exceeded' });
    }

    // Create a new version from current state
    const newVersionNumber = file.currentVersion + 1;
    const currentVersion = await FileVersion.create({
      file: file._id,
      versionNumber: newVersionNumber,
      name: file.name,
      path: file.path,
      size: file.size,
      mimeType: file.mimeType,
      uploadedBy: req.user._id,
      comment: `Restored from version ${version.versionNumber}`
    });

    // Restore to selected version
    file.path = version.path;
    file.size = version.size;
    file.mimeType = version.mimeType;
    file.currentVersion = newVersionNumber;
    file.versions.push(currentVersion._id);
    await file.save();

    // Update storage
    user.storageUsed += sizeDiff;
    await user.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'version_restore',
      targetFile: file._id,
      details: {
        fileName: file.name,
        restoredVersion: version.versionNumber,
        newVersion: newVersionNumber
      }
    });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete version
// @route   DELETE /api/versions/:versionId
// @access  Private
export const deleteVersion = async (req, res) => {
  try {
    const version = await FileVersion.findById(req.params.versionId);

    if (!version) {
      return res.status(404).json({ message: 'Version not found' });
    }

    const file = await File.findById(version.file);

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check if user is owner
    if (file.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Don't allow deleting current version
    if (version.versionNumber === file.currentVersion) {
      return res.status(400).json({ message: 'Cannot delete current version' });
    }

    // Delete physical file
    if (version.path && fs.existsSync(version.path)) {
      deleteFileUtil(version.path);
    }

    // Update user storage
    const user = await User.findById(req.user._id);
    user.storageUsed = Math.max(0, user.storageUsed - version.size);
    await user.save();

    // Remove from file's versions array
    file.versions = file.versions.filter(v => v.toString() !== version._id.toString());
    await file.save();

    // Delete version record
    await FileVersion.deleteOne({ _id: version._id });

    res.json({ message: 'Version deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
