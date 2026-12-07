const { v2: cloudinary } = require('cloudinary');

/**
 * Configures the Cloudinary SDK once at startup using env credentials.
 */
const configureStorage = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    console.warn(
      'Cloudinary env vars are incomplete. File upload routes will fail until configured in .env.'
    );
    return;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
};

/**
 * Streams an in-memory file Buffer directly to Cloudinary.
 * Photos use resource_type 'image'; documents use 'raw'.
 */
const uploadBufferToCloudinary = (buffer, { userId, fileType, originalName }) => {
  const resourceType = fileType === 'photo' ? 'image' : 'raw';
  const folder = `myvault/${userId}/${fileType}s`;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        use_filename: true,
        unique_filename: true,
        filename_override: originalName,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          fileUrl: result.secure_url,
          storageKey: result.public_id,
          resourceType,
        });
      }
    );

    stream.end(buffer);
  });
};

/**
 * Permanently removes a file from Cloudinary using its stored public_id and resource_type.
 */
const deleteFromCloudinary = async (storageKey, resourceType = 'image') => {
  if (!storageKey) return;
  await cloudinary.uploader.destroy(storageKey, { resource_type: resourceType });
};

module.exports = {
  cloudinary,
  configureStorage,
  uploadBufferToCloudinary,
  deleteFromCloudinary,
};
