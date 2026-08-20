const rateLimit = require("express-rate-limit");

// LOGIN RATE LIMITER

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  // Maximum login attempts from one IP
  max: 10,

  standardHeaders: true,

  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    code: "LOGIN_RATE_LIMIT_EXCEEDED",
    message: "Too many login attempts. Please try again later.",
  },
});

// REGISTER RATE LIMITER

const registerRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 5,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    code: "REGISTER_RATE_LIMIT_EXCEEDED",
    message: "Too many registration attempts. Please try again later.",
  },
});

module.exports = {
  loginRateLimiter,
  registerRateLimiter,
};
