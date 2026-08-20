const express = require("express");

const router = express.Router();

const PaymentController = require("../controllers/payment.controller");

const validate = require("../middleware/validate");

const {
  createPaymentOrderSchema,
  verifyPaymentSchema,
} = require("../validators/payment.validator");

const { authenticate, isAdmin } = require("../middleware/authenticate");

router.post(
  "/createPaymentOrder",
  authenticate,
  validate(createPaymentOrderSchema),
  PaymentController.createPaymentOrder,
);

router.post(
  "/verifyPayment",
  authenticate,
  validate(verifyPaymentSchema),
  PaymentController.verifyPayment,
);

router.post(
  "/markPaymentFailed",
  authenticate,
  PaymentController.markPaymentFailed,
);

router.post(
  "/refundPayment",
  authenticate,
  isAdmin,
  PaymentController.refundPayment,
);

module.exports = router;
