const Joi = require('joi')

// Register User Schema

const registerSchema = Joi.object({
    firstName:Joi.string()
        .trim()
        .min(2)
        .max(30)
        .required()
        .messages({
           "string.empty": "First name is required",
           "string.min": "First name must be at least 2 characters",
           "string.max": "First name cannot exceed 30 characters",
        }),

    lastName:Joi.string()
        .trim()
        .min(2)
        .max(30)
        .required()
        .messages({
           "string.empty": "Last name is required",
           "string.min": "Last name must be at least 2 characters",
           "string.max": "Last name cannot exceed 30 characters",
        }),

    email:Joi.string()
        .trim()
        .lowercase()
        .required()
        .email()
        .messages({
            "string.email": "Please enter a valid email",
            "string.empty": "Email is required",
        }),

    password: Joi.string()
        .min(8)
        .max(30)
        .pattern(
            new RegExp("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&]).+$")
        )
        .required()
        .messages({
            "string.empty": "Password is required",
            "string.min": "Password must be at least 8 characters",
            "string.pattern.base":
                "Password must contain uppercase, lowercase, number and special character",
        }),

    phone: Joi.string()
        .trim()
        .allow(""),

    avatar: Joi.object({
        url: Joi.string().allow(""),
        publicId: Joi.string().allow(""),
        alt: Joi.string().allow(""),
    }).optional(),

})

// User Login Schema


const loginSchema = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email()
    .required()
    .messages({
      "string.email": "Please enter a valid email",
      "string.empty": "Email is required",
    }),

  password: Joi.string()
    .required()
    .messages({
      "string.empty": "Password is required",
    }),
});

module.exports = {
  registerSchema,
  loginSchema,
};