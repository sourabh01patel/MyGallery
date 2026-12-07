const mongoose = require('mongoose');

const albumSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Album name is required'],
      trim: true,
      minlength: [1, 'Album name cannot be empty'],
      maxlength: [100, 'Album name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    photos: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
      },
    ],
  },
  {
    timestamps: true,
  }
);

albumSchema.index({ userId: 1, name: 1 });

module.exports = mongoose.model('Album', albumSchema);
