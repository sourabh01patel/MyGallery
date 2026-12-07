const crypto = require('crypto');

/**
 * Computes a deterministic SHA-256 hex digest from a file Buffer.
 * Used to detect duplicate uploads per user without comparing file names.
 */
const computeFileHash = (buffer) => {
  return crypto.createHash('sha256').update(buffer).digest('hex');
};

module.exports = { computeFileHash };
