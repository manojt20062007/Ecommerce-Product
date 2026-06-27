const cloudinary = require('cloudinary').v2;
const config = require('../config/default');

cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret
});

exports.uploadImage = async (file) => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder: 'ecommerce',
      resource_type: 'auto'
    });

    return {
      publicId: result.public_id,
      url: result.secure_url
    };
  } catch (err) {
    throw new Error(`Cloudinary upload failed: ${err.message}`);
  }
};

exports.deleteImage = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
    return true;
  } catch (err) {
    throw new Error(`Cloudinary delete failed: ${err.message}`);
  }
};
