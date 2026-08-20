const Joi = require("joi");

// ==========================================
// MongoDB ObjectId Validation
// ==========================================

const objectId = Joi.string().hex().length(24).messages({
  "string.length": "Invalid Product ID",
  "string.hex": "Invalid Product ID",
});

// ==========================================
// SHIPPING ADDRESS
// ==========================================

const shippingAddressSchema = Joi.object({
  firstName: Joi.string().trim().min(2).max(50).required().messages({
    "string.empty": "First name is required",
    "string.min": "First name must be at least 2 characters",
    "string.max": "First name cannot exceed 50 characters",
    "any.required": "First name is required",
  }),

  lastName: Joi.string().trim().min(2).max(50).required().messages({
    "string.empty": "Last name is required",
    "string.min": "Last name must be at least 2 characters",
    "string.max": "Last name cannot exceed 50 characters",
    "any.required": "Last name is required",
  }),

  phone: Joi.string()
    .trim()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.pattern.base": "Invalid Indian phone number",
      "any.required": "Phone number is required",
    }),

  addressLine1: Joi.string().trim().min(5).max(200).required().messages({
    "string.empty": "Address is required",
    "string.min": "Address must be at least 5 characters",
    "string.max": "Address cannot exceed 200 characters",
    "any.required": "Address is required",
  }),

  addressLine2: Joi.string().trim().max(200).allow("").default(""),

  city: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "City is required",
    "any.required": "City is required",
  }),

  state: Joi.string().trim().min(2).max(100).required().messages({
    "string.empty": "State is required",
    "any.required": "State is required",
  }),

  postalCode: Joi.string()
    .trim()
    .pattern(/^[1-9][0-9]{5}$/)
    .required()
    .messages({
      "string.empty": "Postal code is required",
      "string.pattern.base": "Invalid postal code",
      "any.required": "Postal code is required",
    }),

  country: Joi.string().trim().default("India"),
});

// ==========================================
// CREATE ORDER
// ==========================================

const createOrderSchema = Joi.object({
  shippingAddress: shippingAddressSchema.required().messages({
    "any.required": "Shipping address is required",
  }),

  paymentMethod: Joi.string()
    .valid("COD", "Razorpay")
    .default("Razorpay")
    .messages({
      "any.only": "Invalid payment method",
    }),

  notes: Joi.string().trim().max(500).allow("").default("").messages({
    "string.max": "Notes cannot exceed 500 characters",
  }),
}).unknown(false);

// ==========================================
// UPDATE ORDER STATUS
// ==========================================

const updateOrderStatusSchema = Joi.object({
  orderStatus: Joi.string()
    .valid(
      "Pending",
      "Confirmed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    )
    .required()
    .messages({
      "any.only": "Invalid order status",
      "any.required": "Order status is required",
    }),
}).unknown(false);

// ==========================================
// UPDATE PAYMENT STATUS
// ==========================================

const updatePaymentStatusSchema = Joi.object({
  paymentStatus: Joi.string()
    .valid("Pending", "Paid", "Failed", "Refunded")
    .required()
    .messages({
      "any.only": "Invalid payment status",
      "any.required": "Payment status is required",
    }),

  paymentId: Joi.string().trim().allow("").default(""),
}).unknown(false);

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  updatePaymentStatusSchema,
  shippingAddressSchema,
  objectId,
};
