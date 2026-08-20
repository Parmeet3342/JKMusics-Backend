const Joi = require("joi");

const createSubCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    "string.empty": "SubCategory name is required",
    "string.min": "SubCategory name must be at least 2 characters",
    "string.max": "SubCategory name cannot exceed 60 characters",
  }),

  category: Joi.string().required().hex().length(24).messages({
    "string.empty": "Category is required",
    "string.length": "Invalid Category Id",
  }),

  description: Joi.string().allow("").max(500),

  image: Joi.object({
    url: Joi.string().allow(""),
    publicId: Joi.string().allow(""),
    alt: Joi.string().allow(""),
  }).optional(),

  sortOrder: Joi.number().integer().min(0).default(0),

  isActive: Joi.boolean().default(true),
});

module.exports = {
  createSubCategorySchema,
};
