import mongoose from 'mongoose';

const fileVersionSchema = new mongoose.Schema({
  file: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'File',
    required: true
  },
  versionNumber: {
    type: Number,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  path: {
    type: String,
    required: true
  },
  size: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  comment: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for better query performance
fileVersionSchema.index({ file: 1, versionNumber: -1 });

export default mongoose.model('FileVersion', fileVersionSchema);
