const Joi = require("joi");

// ==========================================
// MONGODB OBJECT ID
// ==========================================

const objectId = Joi.string().trim().hex().length(24).messages({
  "string.empty": "ID is required",
  "string.length": "Invalid ID",
  "string.hex": "Invalid ID",
  "any.required": "ID is required",
});

// ==========================================
// COMMON PARAMETER SCHEMAS
// ==========================================

// Product route using :id
const productIdParamsSchema = Joi.object({
  id: objectId.required(),
}).unknown(false);

// Product route using :productId
const productIdProductParamsSchema = Joi.object({
  productId: objectId.required(),
}).unknown(false);

// Product image route
const productImageParamsSchema = Joi.object({
  productId: objectId.required(),
  imageId: objectId.required(),
}).unknown(false);

// Category
const categoryIdParamsSchema = Joi.object({
  categoryId: objectId.required(),
}).unknown(false);

// SubCategory
const subCategoryIdParamsSchema = Joi.object({
  subCategoryId: objectId.required(),
}).unknown(false);

// Brand
const brandIdParamsSchema = Joi.object({
  brandId: objectId.required(),
}).unknown(false);

// Order
const orderIdParamsSchema = Joi.object({
  orderId: objectId.required(),
}).unknown(false);

// Generic :id
const idParamsSchema = Joi.object({
  id: objectId.required(),
}).unknown(false);

module.exports = {
  objectId,

  productIdParamsSchema,
  productIdProductParamsSchema,
  productImageParamsSchema,

  categoryIdParamsSchema,
  subCategoryIdParamsSchema,
  brandIdParamsSchema,
  orderIdParamsSchema,
  idParamsSchema,
};
