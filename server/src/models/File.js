const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: [true, 'File name is required'],
      trim: true,
      maxlength: [255, 'File name cannot exceed 255 characters'],
    },
    originalName: {
      type: String,
      required: true,
      trim: true,
    },
    fileType: {
      type: String,
      enum: ['photo', 'document'],
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    extension: {
      type: String,
      required: true,
      lowercase: true,
    },
    fileSize: {
      type: Number,
      required: true,
      min: 0,
    },
    fileUrl: {
      type: String,
      required: true,
    },
    storageKey: {
      type: String,
      required: true,
    },
    resourceType: {
      type: String,
      enum: ['image', 'raw'],
      default: 'image',
    },
    folderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Folder',
      default: null,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    fileHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for fast user-scoped queries
fileSchema.index({ userId: 1, isDeleted: 1, createdAt: -1 });
fileSchema.index({ userId: 1, fileType: 1, isDeleted: 1 });
fileSchema.index({ userId: 1, folderId: 1, isDeleted: 1 });
fileSchema.index({ userId: 1, isFavorite: 1, isDeleted: 1 });
fileSchema.index({ userId: 1, fileHash: 1 });

module.exports = mongoose.model('File', fileSchema);
