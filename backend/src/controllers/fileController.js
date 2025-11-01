import File from '../models/File.js';
import FileVersion from '../models/FileVersion.js';
import Activity from '../models/Activity.js';
import User from '../models/User.js';
import { deleteFile as deleteFileUtil, getFileType } from '../utils/fileUtils.js';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

// @desc    Upload file
// @route   POST /api/files/upload
// @access  Private
export const uploadFile = async (req, res) => {
  try {
    const { parent, description } = req.body;
    const uploadedFile = req.file;

    if (!uploadedFile) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Check storage limit
    const user = await User.findById(req.user._id);
    if (user.storageUsed + uploadedFile.size > user.storageLimit) {
      deleteFileUtil(uploadedFile.path);
      return res.status(400).json({ message: 'Storage limit exceeded' });
    }

    // Verify parent folder if provided
    if (parent) {
      const parentFolder = await File.findOne({
        _id: parent,
        owner: req.user._id,
        type: 'folder',
        isDeleted: false
      });
      if (!parentFolder) {
        deleteFileUtil(uploadedFile.path);
        return res.status(404).json({ message: 'Parent folder not found' });
      }
    }

    // Create file record
    const file = await File.create({
      name: uploadedFile.originalname,
      originalName: uploadedFile.originalname,
      path: uploadedFile.path,
      size: uploadedFile.size,
      mimeType: uploadedFile.mimetype,
      type: 'file',
      owner: req.user._id,
      parent: parent || null,
      description
    });

    // Create initial version
    const version = await FileVersion.create({
      file: file._id,
      versionNumber: 1,
      name: uploadedFile.originalname,
      path: uploadedFile.path,
      size: uploadedFile.size,
      mimeType: uploadedFile.mimetype,
      uploadedBy: req.user._id
    });

    file.versions.push(version._id);
    await file.save();

    // Update user storage
    user.storageUsed += uploadedFile.size;
    await user.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'upload',
      targetFile: file._id,
      details: { fileName: file.name, size: file.size }
    });

    res.status(201).json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all files
// @route   GET /api/files
// @access  Private
export const getFiles = async (req, res) => {
  try {
    const { parent, search, type, starred, recent } = req.query;

    let query = {
      owner: req.user._id,
      isDeleted: false
    };

    // Filter by parent folder
    if (parent === 'null' || parent === 'root') {
      query.parent = null;
    } else if (parent) {
      query.parent = parent;
    }

    // Search by name
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by starred
    if (starred === 'true') {
      query.isStarred = true;
    }

    // Get files
    let filesQuery = File.find(query)
      .populate('owner', 'name email avatar')
      .populate('sharedWith.user', 'name email avatar')
      .sort({ type: -1, createdAt: -1 });

    // Recent files (last 7 days, excluding folders)
    if (recent === 'true') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      query.createdAt = { $gte: sevenDaysAgo };
      query.type = 'file';
      filesQuery = File.find(query)
        .populate('owner', 'name email avatar')
        .sort({ createdAt: -1 })
        .limit(50);
    }

    const files = await filesQuery;

    // Filter by file type if specified
    let filteredFiles = files;
    if (type) {
      filteredFiles = files.filter(file => {
        const fileType = getFileType(file.mimeType);
        return fileType === type;
      });
    }

    res.json(filteredFiles);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get file by ID
// @route   GET /api/files/:id
// @access  Private
export const getFileById = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      isDeleted: false
    })
      .populate('owner', 'name email avatar')
      .populate('sharedWith.user', 'name email avatar')
      .populate('versions');

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Check access permission
    const hasAccess =
      file.owner._id.toString() === req.user._id.toString() ||
      file.sharedWith.some(share => share.user._id.toString() === req.user._id.toString());

    if (!hasAccess) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update last accessed
    file.lastAccessedAt = new Date();
    await file.save();

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Download file
// @route   GET /api/files/:id/download
// @access  Private
export const downloadFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      type: 'file',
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

    // Check if file exists on disk
    if (!fs.existsSync(file.path)) {
      return res.status(404).json({ message: 'File not found on server' });
    }

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'download',
      targetFile: file._id,
      details: { fileName: file.name }
    });

    // Send file
    res.download(file.path, file.originalName);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create folder
// @route   POST /api/files/folder
// @access  Private
export const createFolder = async (req, res) => {
  try {
    const { name, parent } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Folder name is required' });
    }

    // Verify parent folder if provided
    if (parent) {
      const parentFolder = await File.findOne({
        _id: parent,
        owner: req.user._id,
        type: 'folder',
        isDeleted: false
      });
      if (!parentFolder) {
        return res.status(404).json({ message: 'Parent folder not found' });
      }
    }

    // Check if folder with same name exists in same location
    const existingFolder = await File.findOne({
      name,
      parent: parent || null,
      owner: req.user._id,
      type: 'folder',
      isDeleted: false
    });

    if (existingFolder) {
      return res.status(400).json({ message: 'Folder with this name already exists' });
    }

    // Create folder
    const folder = await File.create({
      name,
      originalName: name,
      path: '',
      size: 0,
      mimeType: 'folder',
      type: 'folder',
      owner: req.user._id,
      parent: parent || null
    });

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'create_folder',
      targetFile: folder._id,
      details: { folderName: folder.name }
    });

    res.status(201).json(folder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Rename file/folder
// @route   PUT /api/files/:id/rename
// @access  Private
export const renameFile = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    const oldName = file.name;
    file.name = name;
    await file.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'rename',
      targetFile: file._id,
      details: { oldName, newName: name }
    });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Move file/folder
// @route   PUT /api/files/:id/move
// @access  Private
export const moveFile = async (req, res) => {
  try {
    const { parent } = req.body;

    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Verify new parent folder if provided
    if (parent && parent !== 'null') {
      const parentFolder = await File.findOne({
        _id: parent,
        owner: req.user._id,
        type: 'folder',
        isDeleted: false
      });
      if (!parentFolder) {
        return res.status(404).json({ message: 'Parent folder not found' });
      }
    }

    file.parent = parent === 'null' ? null : parent;
    await file.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'move',
      targetFile: file._id,
      details: { fileName: file.name }
    });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Star/Unstar file
// @route   PUT /api/files/:id/star
// @access  Private
export const toggleStar = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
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

    file.isStarred = !file.isStarred;
    await file.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: file.isStarred ? 'star' : 'unstar',
      targetFile: file._id,
      details: { fileName: file.name }
    });

    res.json(file);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete file/folder (move to trash)
// @route   DELETE /api/files/:id
// @access  Private
export const deleteFile = async (req, res) => {
  try {
    const file = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isDeleted: false
    });

    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Mark as deleted
    file.isDeleted = true;
    file.deletedAt = new Date();
    await file.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'delete',
      targetFile: file._id,
      details: { fileName: file.name }
    });

    res.json({ message: 'File moved to trash' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
