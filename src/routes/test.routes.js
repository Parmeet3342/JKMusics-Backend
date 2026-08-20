const express = require("express");
const router = express.Router();

const { authenticate, isAdmin } = require("../middleware/authenticate");

const upload = require("../middleware/upload");

const { uploadToCloudinary } = require("../utils/cloudinary");

router.post(
  "/test-upload",
  authenticate,
  isAdmin,
  upload.array("images", 5),
  async (req, res, next) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please upload at least one image",
        });
      }

      const uploadedImages = [];

      for (const file of req.files) {
        const result = await uploadToCloudinary(file.buffer);

        uploadedImages.push({
          originalName: file.originalname,
          url: result.url,
          publicId: result.publicId,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Images uploaded to Cloudinary successfully",
        data: uploadedImages,
      });
    } catch (error) {
      next(error);
    }
  },
);

module.exports = router;
