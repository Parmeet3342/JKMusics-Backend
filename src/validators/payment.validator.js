const Joi = require("joi");

// CREATE PAYMENT ORDER

const createPaymentOrderSchema = Joi.object({
  orderId: Joi.string().hex().length(24).required(),
}).unknown(false);

// VERIFY PAYMENT

const verifyPaymentSchema = Joi.object({
  razorpayOrderId: Joi.string().required(),

  razorpayPaymentId: Joi.string().required(),

  razorpaySignature: Joi.string().required(),
}).unknown(false);

// MARK PAYMENT FAILED
const markPaymentFailedSchema = Joi.object({
  razorpayOrderId: Joi.string().required(),
}).unknown(false);

// REFUND PAYMENT

const refundPaymentSchema = Joi.object({
  orderId: Joi.string().hex().length(24).required(),
}).unknown(false);

module.exports = {
  createPaymentOrderSchema,
  verifyPaymentSchema,
  markPaymentFailedSchema,
  refundPaymentSchema,
};
