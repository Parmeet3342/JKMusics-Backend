const express = require("express");

const router = express.Router();

const authController = require("../controllers/auth.controller");

const validator = require("../validators/user.validator");

const validate = require("../middleware/validate");

const {
  loginRateLimiter,
  registerRateLimiter,
} = require("../middleware/authRateLimiter");

// register route

router.post(
  "/registerUser",
  registerRateLimiter,
  validate(validator.registerSchema),
  authController.register,
);

router.post(
  "/loginUser",
  loginRateLimiter,
  validate(validator.loginSchema),
  authController.login,
);

router.post("/logoutUser", authController.logout);

module.exports = router;
