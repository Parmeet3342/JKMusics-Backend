const Joi = require("joi");

/*
 * ==========================================
 * MONGODB OBJECT ID
 * ==========================================
 */

const objectId = Joi.string().hex().length(24);

/*
 * ==========================================
 * CLOUDINARY IMAGE VALIDATION
 * ==========================================
 */

const imageSchema = Joi.object({
  url: Joi.string().uri().required().messages({
    "string.uri": "Invalid image URL",
    "any.required": "Image URL is required",
  }),

  publicId: Joi.string().trim().required().messages({
    "string.empty": "Cloudinary public ID is required",
    "any.required": "Cloudinary public ID is required",
  }),

  alt: Joi.string().trim().allow("").default(""),
});

/*
 * ==========================================
 * THUMBNAIL VALIDATION
 * ==========================================
 */

const thumbnailSchema = Joi.object({
  url: Joi.string().uri().required().messages({
    "string.uri": "Invalid thumbnail URL",
    "any.required": "Thumbnail URL is required",
  }),

  publicId: Joi.string().trim().required().messages({
    "string.empty": "Cloudinary thumbnail public ID is required",
    "any.required": "Cloudinary thumbnail public ID is required",
  }),
});

/*
 * ==========================================
 * SPECIFICATION
 * ==========================================
 */

const specificationSchema = Joi.object({
  key: Joi.string().trim().required().messages({
    "string.empty": "Specification key is required",
    "any.required": "Specification key is required",
  }),

  value: Joi.string().trim().required().messages({
    "string.empty": "Specification value is required",
    "any.required": "Specification value is required",
  }),
});

/*
 * ==========================================
 * PRICING
 * ==========================================
 */

const pricingSchema = Joi.object({
  mrp: Joi.number().min(0).required().messages({
    "number.base": "MRP must be a number",
    "number.min": "MRP cannot be negative",
    "any.required": "MRP is required",
  }),

  sellingPrice: Joi.number().min(0).required().messages({
    "number.base": "Selling price must be a number",
    "number.min": "Selling price cannot be negative",
    "any.required": "Selling price is required",
  }),

  discountPercentage: Joi.number().min(0).max(100).default(0).messages({
    "number.base": "Discount percentage must be a number",
    "number.min": "Discount cannot be negative",
    "number.max": "Discount cannot exceed 100%",
  }),
});

/*
 * ==========================================
 * INVENTORY
 * ==========================================
 */

const inventorySchema = Joi.object({
  stock: Joi.number().integer().min(0).default(0).messages({
    "number.base": "Stock must be a number",
    "number.integer": "Stock must be an integer",
    "number.min": "Stock cannot be negative",
  }),

  inStock: Joi.boolean().default(true),
});

/*
 * ==========================================
 * SEO
 * ==========================================
 */

const seoSchema = Joi.object({
  metaTitle: Joi.string().trim().max(70).allow("").messages({
    "string.max": "Meta title cannot exceed 70 characters",
  }),

  metaDescription: Joi.string().trim().max(160).allow("").messages({
    "string.max": "Meta description cannot exceed 160 characters",
  }),

  metaKeywords: Joi.array().items(Joi.string().trim()).default([]),
});

/*
 * ==========================================
 * CREATE PRODUCT
 * ==========================================
 *
 * Images and thumbnail are handled through
 * Multer + Cloudinary.
 */

const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required().messages({
    "string.empty": "Product name is required",
    "string.min": "Product name must be at least 2 characters",
    "string.max": "Product name cannot exceed 150 characters",
    "any.required": "Product name is required",
  }),

  sku: Joi.string().trim().uppercase().required().messages({
    "string.empty": "SKU is required",
    "any.required": "SKU is required",
  }),

  productType: Joi.string()
    .valid("Instrument", "Accessory", "Equipment", "Studio Gear")
    .default("Instrument")
    .messages({
      "any.only": "Invalid product type",
    }),

  warranty: Joi.string().trim().allow("").default(""),

  shortDescription: Joi.string().trim().max(300).allow("").messages({
    "string.max": "Short description cannot exceed 300 characters",
  }),

  description: Joi.string().trim().allow(""),

  category: objectId.required().messages({
    "string.length": "Invalid Category ID",
    "string.hex": "Invalid Category ID",
    "any.required": "Category is required",
  }),

  subCategory: objectId.required().messages({
    "string.length": "Invalid SubCategory ID",
    "string.hex": "Invalid SubCategory ID",
    "any.required": "SubCategory is required",
  }),

  brand: objectId.required().messages({
    "string.length": "Invalid Brand ID",
    "string.hex": "Invalid Brand ID",
    "any.required": "Brand is required",
  }),

  pricing: pricingSchema.required().messages({
    "any.required": "Pricing information is required",
  }),

  inventory: inventorySchema.default({}),

  specifications: Joi.array().items(specificationSchema).default([]),

  features: Joi.array().items(Joi.string().trim()).default([]),

  tags: Joi.array().items(Joi.string().trim().lowercase()).default([]),

  seo: seoSchema.default({}),

  isFeatured: Joi.boolean().default(false),

  isActive: Joi.boolean().default(true),
}).unknown(false);

/*
 * ==========================================
 * UPDATE PRODUCT
 * ==========================================
 */

const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150),

  sku: Joi.string().trim().uppercase(),

  productType: Joi.string().valid(
    "Instrument",
    "Accessory",
    "Equipment",
    "Studio Gear",
  ),

  warranty: Joi.string().trim().allow(""),

  shortDescription: Joi.string().trim().max(300).allow("").messages({
    "string.max": "Short description cannot exceed 300 characters",
  }),

  description: Joi.string().trim().allow(""),

  category: objectId.messages({
    "string.length": "Invalid Category ID",
    "string.hex": "Invalid Category ID",
  }),

  subCategory: objectId.messages({
    "string.length": "Invalid SubCategory ID",
    "string.hex": "Invalid SubCategory ID",
  }),

  brand: objectId.messages({
    "string.length": "Invalid Brand ID",
    "string.hex": "Invalid Brand ID",
  }),

  pricing: pricingSchema,

  inventory: inventorySchema,

  specifications: Joi.array().items(specificationSchema),

  features: Joi.array().items(Joi.string().trim()),

  tags: Joi.array().items(Joi.string().trim().lowercase()),

  seo: seoSchema,

  isFeatured: Joi.boolean(),

  isActive: Joi.boolean(),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required for update",
  });

const adjustInventorySchema = Joi.object({
  quantity: Joi.number().integer().not(0).required(),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  imageSchema,
  thumbnailSchema,
  adjustInventorySchema,
};
