const mongoose = require('mongoose');

const shareLinkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    fileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'File',
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    permission: {
      type: String,
      enum: ['view', 'download'],
      default: 'view',
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    accessCount: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

shareLinkSchema.index({ fileId: 1, userId: 1 });

module.exports = mongoose.model('ShareLink', shareLinkSchema);
