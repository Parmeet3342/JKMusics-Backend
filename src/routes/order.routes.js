const express = require("express");

const router = express.Router();

const OrderController = require("../controllers/order.controller");

const validate = require("../middleware/validate");
const validateParams = require("../middleware/validateParams");

const { orderIdParamsSchema } = require("../validators/common.validators");

const {
  createOrderSchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
} = require("../validators/order.validator");

const { authenticate, isAdmin } = require("../middleware/authenticate");

// CREATE ORDER

router.post(
  "/createOrder",
  authenticate,
  validate(createOrderSchema),
  OrderController.createOrder,
);

// GET MY ORDERS

router.get("/getOrder", authenticate, OrderController.getMyOrders);

// GET ORDER BY ID

router.get(
  "/getOrderById/:orderId",
  authenticate,
  validateParams(orderIdParamsSchema),
  OrderController.getOrderById,
);

// GET ALL ORDERS - ADMIN

router.get(
  "/getAllOrders",
  authenticate,
  isAdmin,
  OrderController.getAllOrders,
);

// UPDATE ORDER STATUS - ADMIN

router.put(
  "/updateOrderStatus/:orderId",
  authenticate,
  isAdmin,
  validateParams(orderIdParamsSchema),
  validate(updateOrderStatusSchema),
  OrderController.updateOrderStatus,
);

// UPDATE PAYMENT STATUS - ADMIN

router.put(
  "/updatePaymentStatus/:orderId",
  authenticate,
  isAdmin,
  validateParams(orderIdParamsSchema),
  validate(updatePaymentStatusSchema),
  OrderController.updatePaymentStatus,
);

// CANCEL MY ORDER - CUSTOMER

router.put(
  "/cancelMyOrder/:orderId",
  authenticate,
  validateParams(orderIdParamsSchema),
  OrderController.cancelMyOrder,
);

// CANCEL ORDER - ADMIN

router.put(
  "/admin/cancelOrder/:orderId",
  authenticate,
  isAdmin,
  validateParams(orderIdParamsSchema),
  OrderController.cancelOrderByAdmin,
);

module.exports = router;
