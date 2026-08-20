const express = require("express");

const router = express.Router();

const validate = require("../middleware/validate");

const CartController = require("../controllers/cart.controller");

const validateParams = require("../middleware/validateParams");

const {
  productIdProductParamsSchema,
} = require("../validators/common.validators");

const {
  addToCartSchema,
  updateCartItemSchema,
} = require("../validators/cart.validator");

const { authenticate } = require("../middleware/authenticate");

router.get("/getCart", authenticate, CartController.getCart);

router.post(
  "/addToCart",
  authenticate,
  validate(addToCartSchema),
  CartController.addToCart,
);

router.put(
  "/updateCart/:productId",
  authenticate,
  validateParams(productIdProductParamsSchema),
  validate(updateCartItemSchema),
  CartController.updateCartItem,
);

router.delete(
  "/removeProduct/:productId",
  authenticate,
  validateParams(productIdProductParamsSchema),
  CartController.removeFromCart,
);

router.delete("/clearCart", authenticate, CartController.clearCart);

module.exports = router;
