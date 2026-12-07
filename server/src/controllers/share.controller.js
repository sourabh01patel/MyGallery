const crypto = require('crypto');
const { Readable } = require('stream');
const ShareLink = require('../models/ShareLink');
const File = require('../models/File');
const { AppError } = require('../middleware/error.middleware');

/**
 * POST /api/share
 * Creates a secure, random-token share link for a user's active file.
 */
const createShareLink = async (req, res, next) => {
  try {
    const { fileId, permission = 'view', expiresInHours } = req.body;

    const file = await File.findOne({
      _id: fileId,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!file) {
      return next(new AppError('File not found.', 404));
    }

    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = expiresInHours
      ? new Date(Date.now() + Number(expiresInHours) * 60 * 60 * 1000)
      : null;

    const shareLink = await ShareLink.create({
      userId: req.user._id,
      fileId: file._id,
      token,
      permission,
      expiresAt,
    });

    res.status(201).json({
      success: true,
      message: 'Share link created successfully',
      shareLink,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/share/my-links
 * Lists all share links created by the authenticated user.
 */
const getMyShareLinks = async (req, res, next) => {
  try {
    const links = await ShareLink.find({ userId: req.user._id })
      .populate('fileId', 'fileName fileType fileSize isDeleted')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      links,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/share/:id
 * Revokes/deletes a share link owned by the authenticated user.
 */
const deleteShareLink = async (req, res, next) => {
  try {
    const link = await ShareLink.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!link) {
      return next(new AppError('Share link not found.', 404));
    }

    res.status(200).json({
      success: true,
      message: 'Share link revoked',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Helper to validate a public share token and load its associated file.
 */
const resolveActiveShareLink = async (token) => {
  const link = await ShareLink.findOne({ token, isActive: true }).populate('fileId');

  if (!link || !link.fileId || link.fileId.isDeleted) {
    throw new AppError('Share link is invalid or the file is no longer available.', 404);
  }

  if (link.expiresAt && link.expiresAt < new Date()) {
    throw new AppError('This share link has expired.', 410);
  }

  return link;
};

/**
 * GET /api/share/:token (PUBLIC)
 * Returns safe file preview data for a valid share link.
 */
const accessSharedFile = async (req, res, next) => {
  try {
    const link = await resolveActiveShareLink(req.params.token);

    link.accessCount += 1;
    await link.save();

    const file = link.fileId;
    res.status(200).json({
      success: true,
      permission: link.permission,
      expiresAt: link.expiresAt,
      file: {
        fileName: file.fileName,
        fileType: file.fileType,
        mimeType: file.mimeType,
        extension: file.extension,
        fileSize: file.fileSize,
        fileUrl: file.fileUrl,
        createdAt: file.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/share/:token/download (PUBLIC)
 * Streams the shared file as an attachment if permission is 'download'.
 */
const downloadSharedFile = async (req, res, next) => {
  try {
    const link = await resolveActiveShareLink(req.params.token);

    if (link.permission !== 'download') {
      return next(new AppError('This share link is view-only and does not allow downloads.', 403));
    }

    const file = link.fileId;
    const upstream = await fetch(file.fileUrl);
    if (!upstream.ok || !upstream.body) {
      return next(new AppError('Failed to fetch file from storage.', 502));
    }

    const safeName = file.fileName.replace(/["\r\n]/g, '_');
    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);

    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createShareLink,
  getMyShareLinks,
  deleteShareLink,
  accessSharedFile,
  downloadSharedFile,
};
