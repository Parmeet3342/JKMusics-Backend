const Joi = require("joi");

const createCategorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required().messages({
    "string.empty": "Category name is required",
    "string.min": "Category name must be at least 2 characters",
    "string.max": "Category name cannot exceed 60 characters",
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
  createCategorySchema,
};
