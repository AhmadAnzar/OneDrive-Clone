import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true
  },
  path: {
    type: String,
    required: function() {
      return this.type === 'file';
    },
    default: ''
  },
  size: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['file', 'folder'],
    default: 'file'
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  parent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    default: null
  },
  isStarred: {
    type: Boolean,
    default: false
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  deletedAt: {
    type: Date
  },
  sharedWith: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    permission: {
      type: String,
      enum: ['view', 'edit', 'comment'],
      default: 'view'
    },
    sharedAt: {
      type: Date,
      default: Date.now
    }
  }],
  publicLink: {
    enabled: {
      type: Boolean,
      default: false
    },
    token: {
      type: String,
      unique: true,
      sparse: true
    },
    permission: {
      type: String,
      enum: ['view', 'edit'],
      default: 'view'
    },
    expiresAt: {
      type: Date
    }
  },
  versions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FileVersion'
  }],
  currentVersion: {
    type: Number,
    default: 1
  },
  tags: [String],
  description: String,
  lastAccessedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
fileSchema.index({ owner: 1, parent: 1, isDeleted: 1 });
fileSchema.index({ name: 'text', description: 'text' });

export default mongoose.model('File', fileSchema);
