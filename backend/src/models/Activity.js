import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    enum: [
      'upload', 'download', 'delete', 'restore', 'rename', 'move',
      'share', 'unshare', 'comment', 'version_restore', 'star', 'unstar',
      'create_folder', 'update_permissions'
    ],
    required: true
  },
  targetFile: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File'
  },
  targetUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  details: {
    type: mongoose.Schema.Types.Mixed
  },
  ipAddress: String,
  userAgent: String
}, {
  timestamps: true
});

// Index for better query performance
activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ targetFile: 1, createdAt: -1 });

export default mongoose.model('Activity', activitySchema);
