const cloudinary = require("../config/cloudinary");

/*
 * ==========================================
 * UPLOAD BUFFER TO CLOUDINARY
 * ==========================================
 */

const uploadToCloudinary = (fileBuffer, folder = "jkmusics/products") => {
  return new Promise((resolve, reject) => {
    if (!fileBuffer) {
      return reject(new Error("File buffer is required"));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      },
    );

    uploadStream.end(fileBuffer);
  });
};

/*
 * ==========================================
 * DELETE IMAGE FROM CLOUDINARY
 * ==========================================
 */

const deleteFromCloudinary = (publicId) => {
  return new Promise((resolve, reject) => {
    if (!publicId) {
      return resolve(null);
    }

    cloudinary.uploader.destroy(
      publicId,
      {
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve(result);
      },
    );
  });
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
};
