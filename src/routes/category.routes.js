const express = require("express");

const router = express.Router();

const {
  authenticate,
  isAdmin,
  isCustomer,
} = require("../middleware/authenticate");

const categoryController = require("../controllers/category.controller");

const { createCategorySchema } = require("../validators/category.validator");

const validate = require("../middleware/validate");
const categoryRepository = require("../repositories/category.repository");

const validateParams = require("../middleware/validateParams");

const { idParamsSchema } = require("../validators/common.validators");
// CATEGORY ROUTES

router.post(
  "/createCategory",
  authenticate,
  isAdmin,
  validate(createCategorySchema),
  categoryController.createCategory,
);

router.get("/allCategories", categoryController.getAllCategories);

router.get("/getCategory/:id", categoryController.getCategoryById);

router.post(
  "/updateCategory/:id",
  authenticate,
  isAdmin,
  validateParams(idParamsSchema),
  validate(createCategorySchema),
  categoryController.updateCategory,
);

router.delete(
  "/deleteCategory/:id",
  authenticate,
  isAdmin,
  validateParams(idParamsSchema),
  categoryController.deleteCategory,
);

module.exports = router;
