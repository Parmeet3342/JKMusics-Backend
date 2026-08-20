const Joi = require("joi");

const createBrandSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    "string.empty": "Brand name is required",
    "string.min": "Brand name must be at least 2 characters",
    "string.max": "Brand name cannot exceed 60 characters",
    "any.required": "Brand name is required",
  }),

  description: Joi.string().allow("").max(500).messages({
    "string.max": "Description cannot exceed 500 characters",
  }),

  logo: Joi.object({
    url: Joi.string().allow(""),
    publicId: Joi.string().allow(""),
    alt: Joi.string().allow(""),
  }).optional(),

  country: Joi.string().trim().max(100).allow("").messages({
    "string.max": "Country cannot exceed 100 characters",
  }),

  website: Joi.string().uri().allow("").messages({
    "string.uri": "Website must be a valid URL",
  }),

  sortOrder: Joi.number().integer().min(0).default(0).messages({
    "number.base": "Sort order must be a number",
    "number.integer": "Sort order must be an integer",
    "number.min": "Sort order cannot be negative",
  }),

  isActive: Joi.boolean().default(true),
});

const updateBrandSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).messages({
    "string.min": "Brand name must be at least 2 characters",
    "string.max": "Brand name cannot exceed 60 characters",
  }),

  description: Joi.string().allow("").max(500),

  logo: Joi.object({
    url: Joi.string().allow(""),
    publicId: Joi.string().allow(""),
    alt: Joi.string().allow(""),
  }),

  country: Joi.string().trim().max(100).allow(""),

  website: Joi.string().uri().allow(""),

  sortOrder: Joi.number().integer().min(0),

  isActive: Joi.boolean(),
})
  .min(1)
  .messages({
    "object.min": "At least one field is required for update",
  });

module.exports = {
  createBrandSchema,
  updateBrandSchema,
};
