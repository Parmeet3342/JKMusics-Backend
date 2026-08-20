const Joi = require("joi");

const { objectId } = require("./common.validators");

// ==========================================
// ADD TO CART
// ==========================================

const addToCartSchema = Joi.object({
  productId: objectId.required(),

  quantity: Joi.number().integer().min(1).max(100).required().messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be a whole number",
    "number.min": "Quantity must be at least 1",
    "number.max": "Quantity cannot exceed 100",
    "any.required": "Product ID and quantity are required",
  }),
}).unknown(false);

// ==========================================
// UPDATE CART ITEM
// ==========================================

const updateCartItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1).max(100).required().messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be a whole number",
    "number.min": "Quantity must be at least 1",
    "number.max": "Quantity cannot exceed 100",
    "any.required": "Quantity is required",
  }),
}).unknown(false);

module.exports = {
  addToCartSchema,
  updateCartItemSchema,
};
