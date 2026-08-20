const express = require("express");

const router = express.Router();

const ProductController = require("../controllers/product.controller");

const validate = require("../middleware/validate");
const validateParams = require("../middleware/validateParams");

const {
  productIdParamsSchema,
  productIdProductParamsSchema,
  productImageParamsSchema,
  categoryIdParamsSchema,
  subCategoryIdParamsSchema,
  brandIdParamsSchema,
} = require("../validators/common.validators");

const {
  createProductSchema,
  updateProductSchema,
  adjustInventorySchema,
} = require("../validators/product.validator");

const { authenticate, isAdmin } = require("../middleware/authenticate");

const upload = require("../middleware/upload");

const parseMultipartJson = require("../middleware/parseMultipartJson");

// ==========================================
// PRODUCT UPLOAD
// ==========================================

const productUpload = upload.fields([
  {
    name: "thumbnail",
    maxCount: 1,
  },
  {
    name: "images",
    maxCount: 5,
  },
]);

// ==========================================
// CREATE PRODUCT
// ==========================================

router.post(
  "/createProduct",
  authenticate,
  isAdmin,
  productUpload,
  parseMultipartJson,
  validate(createProductSchema),
  ProductController.createProduct,
);

// ==========================================
// UPDATE PRODUCT
// ==========================================

router.put(
  "/updateProduct/:id",
  authenticate,
  isAdmin,
  validateParams(productIdParamsSchema),
  productUpload,
  parseMultipartJson,
  validate(updateProductSchema),
  ProductController.updateProduct,
);

// ==========================================
// UPDATE PRODUCT THUMBNAIL
// ==========================================

router.put(
  "/:productId/thumbnail",
  authenticate,
  isAdmin,
  validateParams(productIdProductParamsSchema),
  upload.single("thumbnail"),
  ProductController.updateProductThumbnail,
);
// ==========================================
// DELETE SINGLE PRODUCT IMAGE
// ==========================================

router.delete(
  "/:productId/images/:imageId",
  authenticate,
  isAdmin,
  validateParams(productImageParamsSchema),
  ProductController.deleteProductImage,
);

// ==========================================
// DELETE PRODUCT
// ==========================================

router.delete(
  "/deleteProduct/:id",
  authenticate,
  isAdmin,
  validateParams(productIdParamsSchema),
  ProductController.deleteProduct,
);

// ==========================================
// GET ALL PRODUCTS
// ==========================================

router.get("/getAllProducts", ProductController.getAllProducts);

// ==========================================
// GET PRODUCT BY ID
// ==========================================

router.get(
  "/getProductById/:id",
  validateParams(productIdParamsSchema),
  ProductController.getProductById,
);

// ==========================================
// GET PRODUCTS BY CATEGORY
// ==========================================

router.get(
  "/getProductByCategory/:categoryId",
  validateParams(categoryIdParamsSchema),
  ProductController.getProductByCategory,
);

// ==========================================
// GET PRODUCTS BY SUBCATEGORY
// ==========================================

router.get(
  "/getProductBySubCategory/:subCategoryId",
  validateParams(subCategoryIdParamsSchema),
  ProductController.getProductBySubCategory,
);

// ==========================================
// GET PRODUCTS BY BRAND
// ==========================================

router.get(
  "/getProductByBrand/:brandId",
  validateParams(brandIdParamsSchema),
  ProductController.getProductByBrand,
);

// ==========================================
// ADJUST INVENTORY
// ==========================================

router.patch(
  "/:productId/inventory",
  authenticate,
  isAdmin,
  validateParams(productIdProductParamsSchema),
  validate(adjustInventorySchema),
  ProductController.adjustInventory,
);

module.exports = router;
