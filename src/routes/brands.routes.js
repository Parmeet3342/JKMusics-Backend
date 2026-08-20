const express = require("express");

const router = express.Router();

const brandController = require("../controllers/brands.controller");

const { authenticate, isAdmin } = require("../middleware/authenticate");

const validate = require("../middleware/validate");

const { idParamsSchema } = require("../middleware/validateParams");

const {
  createBrandSchema,
  updateBrandSchema,
} = require("../validators/brand.validator");

const validateParams = require("../middleware/validateParams");

router.post(
  "/createBrand",
  authenticate,
  isAdmin,
  validate(createBrandSchema),
  brandController.createBrand,
);

router.put(
  "/updateBrand",
  authenticate,
  isAdmin,
  validate(updateBrandSchema),
  brandController.updateBrand,
);

router.delete(
  "/deleteBrand",
  authenticate,
  isAdmin,
  brandController.deleteBrand,
);

router.get("/getAllBrands", brandController.getAllBrands);

router.get(
  "/getBrandById/:id",
  validateParams(idParamsSchema),
  brandController.getBrandById,
);

module.exports = router;
