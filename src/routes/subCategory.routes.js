const express = require("express");

const router = express.Router();

const validate = require("../middleware/validate");

const {
  createSubCategorySchema,
} = require("../validators/subCategory.validator");

const {
  authenticate,
  isAdmin,
  isCustomer,
} = require("../middleware/authenticate");

const subCategoryController = require("../controllers/subCategory.controller");

const validateParams = require("../middleware/validateParams");

const {
  idParamsSchema,
  categoryIdParamsSchema,
} = require("../validators/common.validators");

router.post(
  "/createSubCategory",
  authenticate,
  isAdmin,
  validate(createSubCategorySchema),
  subCategoryController.createSubCategory,
);

router.delete(
  "/deleteSubCatgeory/:id",
  authenticate,
  isAdmin,
  validateParams(idParamsSchema),
  subCategoryController.deleteSubCategory,
);

// Public Routes

router.get("/getAllSubCategories", subCategoryController.findAllSubCategories);

router.get(
  "/getSubCategoryById/:id",
  validateParams(idParamsSchema),
  subCategoryController.getSubCategoryById,
);

router.get(
  "/category/:categoryId",
  validateParams(categoryIdParamsSchema),
  subCategoryController.getSubCategoriesByCategory,
);

module.exports = router;
