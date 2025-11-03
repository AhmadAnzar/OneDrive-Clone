import mongoose from 'mongoose';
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

    // Emit real-time update to all clients
    const io = req.app.get('io');
    io.emit('file_created', {
      file: await file.populate('owner', 'name email avatar'),
      userId: req.user._id.toString(),
      parent: parent || null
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
    const { parent, search, type, recent, sortBy, sortOrder } = req.query;

    let query = {
      owner: req.user._id,
      isDeleted: false
    };

    // Filter by parent folder
    if (parent === 'null' || parent === 'root' || parent === null || parent === undefined) {
      query.parent = null;
    } else if (parent) {
      query.parent = parent;
    } else {
      // If no parent specified at all, default to root
      query.parent = null;
    }

    // Search by name (using regex for partial matching)
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    // Determine sort options
    let sortOptions = {};
    if (sortBy) {
      switch (sortBy) {
        case 'name':
          sortOptions.name = sortOrder === 'desc' ? -1 : 1;
          break;
        case 'size':
          sortOptions.size = sortOrder === 'desc' ? -1 : 1;
          break;
        case 'modified':
        case 'date':
          sortOptions.updatedAt = sortOrder === 'desc' ? -1 : 1;
          break;
        default:
          sortOptions.type = -1; // Folders first
          sortOptions.createdAt = -1; // Newest first
      }
    } else {
      // Default sort: folders first, then by creation date
      sortOptions.type = -1;
      sortOptions.createdAt = -1;
    }

    // Get files
    let filesQuery = File.find(query)
      .populate('owner', 'name email avatar')
      .populate('sharedWith.user', 'name email avatar')
      .sort(sortOptions);

    // Recent files (last 30 days, excluding folders) - like OneDrive
    if (recent === 'true') {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      query.lastAccessedAt = { $gte: thirtyDaysAgo, $ne: null };
      query.type = 'file';
      filesQuery = File.find(query)
        .populate('owner', 'name email avatar')
        .sort({ lastAccessedAt: -1 }) // Most recently accessed first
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

    // Update last accessed time (for Recent files - like OneDrive)
    file.lastAccessedAt = new Date();
    await file.save();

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

    // Emit real-time update to all clients
    const io = req.app.get('io');
    io.emit('file_created', {
      file: await folder.populate('owner', 'name email avatar'),
      userId: req.user._id.toString(),
      parent: parent || null
    });

    res.status(201).json(folder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create document
// @route   POST /api/files/document
// @access  Private
export const createDocument = async (req, res) => {
  try {
    const { name, type, parent } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Document name is required' });
    }

    if (!type) {
      return res.status(400).json({ message: 'Document type is required' });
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

    // Check if file with same name exists in same location
    const existingFile = await File.findOne({
      name,
      parent: parent || null,
      owner: req.user._id,
      isDeleted: false
    });

    if (existingFile) {
      return res.status(400).json({ message: 'File with this name already exists' });
    }

    // Get MIME type based on document type
    const mimeTypes = {
      word: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      powerpoint: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      onenote: 'application/onenote',
      survey: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      text: 'text/plain'
    };

    const mimeType = mimeTypes[type] || 'application/octet-stream';

    // Create empty file content
    let content = '';
    if (type === 'text') {
      content = ''; // Empty text file
    } else {
      // For Office documents, create a minimal empty file
      // In production, you'd use proper libraries to create actual Office files
      content = `Empty ${type} document`;
    }

    // Generate unique file path
    const uploadDir = process.env.UPLOAD_PATH || './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const fileName = `${uuidv4()}-${name}`;
    const filePath = path.join(uploadDir, fileName);

    // Write file to disk
    fs.writeFileSync(filePath, content);
    const fileSize = fs.statSync(filePath).size;

    // Check storage limit
    const user = await User.findById(req.user._id);
    if (user.storageUsed + fileSize > user.storageLimit) {
      fs.unlinkSync(filePath);
      return res.status(400).json({ message: 'Storage limit exceeded' });
    }

    // Create file record
    const file = await File.create({
      name,
      originalName: name,
      path: filePath,
      size: fileSize,
      mimeType,
      type: 'file',
      owner: req.user._id,
      parent: parent || null
    });

    // Create initial version
    const version = await FileVersion.create({
      file: file._id,
      versionNumber: 1,
      name: name,
      path: filePath,
      size: fileSize,
      mimeType,
      uploadedBy: req.user._id
    });

    file.versions.push(version._id);
    await file.save();

    // Update user storage
    user.storageUsed += fileSize;
    await user.save();

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'create_document',
      targetFile: file._id,
      details: { fileName: file.name, documentType: type }
    });

    // Emit real-time update to all clients
    const io = req.app.get('io');
    io.emit('file_created', {
      file: await file.populate('owner', 'name email avatar'),
      userId: req.user._id.toString(),
      parent: parent || null
    });

    res.status(201).json(file);
  } catch (error) {
    console.error('Error creating document:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Rename file/folder
// @route   PUT /api/files/:id/rename
// @access  Private
export const renameFile = async (req, res) => {
  try {
    const { name, lastModified } = req.body;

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

    // Check for version conflict
    if (lastModified && file.updatedAt > new Date(lastModified)) {
      return res.status(409).json({
        message: 'Conflict detected',
        conflict: true,
        serverVersion: {
          name: file.name,
          modifiedAt: file.updatedAt,
          modifiedBy: file.owner
        }
      });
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

    // Emit real-time update to all clients
    const io = req.app.get('io');
    io.emit('file_renamed', {
      fileId: file._id.toString(),
      oldName,
      newName: name,
      userId: req.user._id.toString()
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
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { parent } = req.body;
    const fileId = req.params.id;

    // Get the file/folder to be moved
    const file = await File.findOne({
      _id: fileId,
      owner: req.user._id,
      isDeleted: false
    }).session(session);

    if (!file) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'File not found' });
    }

    // Prevent moving a folder into itself or its own subfolders
    if (parent && parent !== 'null') {
      if (fileId === parent) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: 'Cannot move a folder into itself' });
      }

      // Check if the target parent is a subfolder of the current folder
      let currentParentId = parent;
      while (currentParentId) {
        if (currentParentId.toString() === fileId.toString()) {
          await session.abortTransaction();
          session.endSession();
          return res.status(400).json({ message: 'Cannot move a folder into its own subfolder' });
        }
        const parentFolder = await File.findOne({ _id: currentParentId }).session(session);
        currentParentId = parentFolder?.parent;
      }

      // Verify new parent folder exists and is a folder
      const parentFolder = await File.findOne({
        _id: parent,
        owner: req.user._id,
        type: 'folder',
        isDeleted: false
      }).session(session);

      if (!parentFolder) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Parent folder not found' });
      }
    }

    const oldParent = file.parent;
    // Normalize parent value: 'null', null, undefined, or empty string should all become null
    file.parent = (!parent || parent === 'null' || parent === 'undefined') ? null : parent;
    await file.save({ session });

    // If moving a folder, update all children's paths
    if (file.type === 'folder') {
      await updateFolderChildrenPaths(file._id, session);
    }

    // Log activity
    await Activity.create([{
      user: req.user._id,
      action: 'move',
      targetFile: file._id,
      details: { 
        fileName: file.name,
        from: oldParent ? 'another folder' : 'root',
        to: parent ? 'another folder' : 'root'
      }
    }], { session });

    // Commit the transaction
    await session.commitTransaction();
    session.endSession();

    // Emit real-time update to all clients
    const io = req.app.get('io');
    io.emit('file_moved', {
      fileId: file._id.toString(),
      oldParent: oldParent ? oldParent.toString() : null,
      newParent: file.parent ? file.parent.toString() : null,
      userId: req.user._id.toString(),
      isFolder: file.type === 'folder'
    });

    res.json(file);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Error moving file/folder:', error);
    res.status(500).json({ message: error.message });
  }
};

// Helper function to update paths of all children when a folder is moved
const updateFolderChildrenPaths = async (folderId, session) => {
  const children = await File.find({ parent: folderId, isDeleted: false }).session(session);

  // Process children recursively
  for (const child of children) {
    if (child.type === 'folder') {
      await updateFolderChildrenPaths(child._id, session);
    }
  }
};

// Helper function to recursively mark folder children as deleted
const markChildrenAsDeleted = async (parentId, deletedAt) => {
  const children = await File.find({
    parent: parentId,
    isDeleted: false
  });

  for (const child of children) {
    child.isDeleted = true;
    child.deletedAt = deletedAt;
    await child.save();

    // If child is a folder, recursively mark its children
    if (child.type === 'folder') {
      await markChildrenAsDeleted(child._id, deletedAt);
    }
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

    const deletedAt = new Date();

    // Mark as deleted
    file.isDeleted = true;
    file.deletedAt = deletedAt;
    await file.save();

    // If it's a folder, recursively mark all children as deleted
    if (file.type === 'folder') {
      await markChildrenAsDeleted(file._id, deletedAt);
    }

    // Log activity
    await Activity.create({
      user: req.user._id,
      action: 'delete',
      targetFile: file._id,
      details: { fileName: file.name }
    });

    // Emit real-time update to all clients
    const io = req.app.get('io');
    io.emit('file_deleted', {
      fileId: file._id.toString(),
      userId: req.user._id.toString(),
      parent: file.parent
    });

    res.json({ message: 'File moved to trash' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Copy file/folder
// @route   POST /api/files/:id/copy
// @access  Private
export const copyFile = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { parent, name } = req.body;
    const fileId = req.params.id;

    // Get the file/folder to be copied
    const originalFile = await File.findOne({
      _id: fileId,
      owner: req.user._id,
      isDeleted: false
    }).session(session);

    if (!originalFile) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: 'File not found' });
    }

    // Verify target parent folder if provided
    if (parent && parent !== 'null') {
      const parentFolder = await File.findOne({
        _id: parent,
        owner: req.user._id,
        type: 'folder',
        isDeleted: false
      }).session(session);

      if (!parentFolder) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: 'Parent folder not found' });
      }
    }

    // Get user and check storage limit
    const user = await User.findById(req.user._id).session(session);
    const copySize = await calculateFolderSize(originalFile._id);

    if (user.storageUsed + copySize > user.storageLimit) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: 'Storage limit exceeded' });
    }

    // Copy the file/folder
    const copiedFile = await copyFileRecursive(
      originalFile,
      parent && parent !== 'null' ? parent : null,
      name || `${originalFile.name} - Copy`,
      req.user._id,
      session
    );

    // Update user storage
    user.storageUsed += copySize;
    await user.save({ session });

    // Log activity
    await Activity.create([{
      user: req.user._id,
      action: 'copy',
      targetFile: copiedFile._id,
      details: {
        fileName: copiedFile.name,
        originalFileName: originalFile.name
      }
    }], { session });

    // Commit the transaction
    await session.commitTransaction();
    session.endSession();

    // Emit real-time update to all clients
    const io = req.app.get('io');
    io.emit('file_created', {
      file: await copiedFile.populate('owner', 'name email avatar'),
      userId: req.user._id.toString(),
      parent: copiedFile.parent
    });

    res.status(201).json(copiedFile);
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error('Error copying file/folder:', error);
    res.status(500).json({ message: error.message });
  }
};

// Helper function to copy a file/folder recursively
const copyFileRecursive = async (originalFile, newParent, newName, userId, session) => {
  // Create a copy of the file/folder
  const fileCopy = {
    name: newName,
    originalName: originalFile.originalName,
    path: originalFile.path,
    size: originalFile.size,
    mimeType: originalFile.mimeType,
    type: originalFile.type,
    owner: userId,
    parent: newParent,
    description: originalFile.description,
    tags: originalFile.tags
  };

  // If it's a file, copy the physical file
  if (originalFile.type === 'file' && originalFile.path) {
    const newPath = originalFile.path.replace(
      path.basename(originalFile.path),
      `${Date.now()}_${path.basename(originalFile.path)}`
    );

    // Copy physical file
    if (fs.existsSync(originalFile.path)) {
      fs.copyFileSync(originalFile.path, newPath);
      fileCopy.path = newPath;
    }
  }

  // Create the new file record
  const newFile = await File.create([fileCopy], { session });
  const copiedFile = newFile[0];

  // If it's a file, copy versions
  if (originalFile.type === 'file' && originalFile.versions.length > 0) {
    const latestVersion = await FileVersion.findById(originalFile.versions[originalFile.versions.length - 1]);

    if (latestVersion) {
      const versionCopy = await FileVersion.create([{
        file: copiedFile._id,
        versionNumber: 1,
        name: latestVersion.name,
        path: copiedFile.path,
        size: latestVersion.size,
        mimeType: latestVersion.mimeType,
        uploadedBy: userId
      }], { session });

      copiedFile.versions.push(versionCopy[0]._id);
      await copiedFile.save({ session });
    }
  }

  // If it's a folder, recursively copy children
  if (originalFile.type === 'folder') {
    const children = await File.find({
      parent: originalFile._id,
      isDeleted: false
    }).session(session);

    for (const child of children) {
      await copyFileRecursive(child, copiedFile._id, child.name, userId, session);
    }
  }

  return copiedFile;
};

// Helper function to calculate total size of a folder
const calculateFolderSize = async (folderId) => {
  const file = await File.findById(folderId);

  if (!file) return 0;

  if (file.type === 'file') {
    return file.size;
  }

  // If it's a folder, calculate size of all children
  let totalSize = 0;
  const children = await File.find({ parent: folderId, isDeleted: false });

  for (const child of children) {
    if (child.type === 'file') {
      totalSize += child.size;
    } else {
      totalSize += await calculateFolderSize(child._id);
    }
  }

  return totalSize;
};

// @desc    Get folder breadcrumb path
// @route   GET /api/files/:id/breadcrumbs
// @access  Private
export const getBreadcrumbs = async (req, res) => {
  try {
    const folder = await File.findOne({
      _id: req.params.id,
      owner: req.user._id,
      type: 'folder',
      isDeleted: false
    });

    if (!folder) {
      return res.status(404).json({ message: 'Folder not found' });
    }

    // Build breadcrumb trail by traversing up the parent chain
    const breadcrumbs = [];
    let currentFolder = folder;

    while (currentFolder) {
      breadcrumbs.unshift({
        id: currentFolder._id,
        name: currentFolder.name
      });

      if (currentFolder.parent) {
        currentFolder = await File.findOne({
          _id: currentFolder.parent,
          owner: req.user._id,
          type: 'folder',
          isDeleted: false
        });
      } else {
        currentFolder = null;
      }
    }

    res.json(breadcrumbs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
