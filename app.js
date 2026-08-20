const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

// ==========================================
// LOAD ENVIRONMENT VARIABLES
// ==========================================

dotenv.config();

// ==========================================
// CREATE APP
// ==========================================

const app = express();

// ==========================================
// TRUST PROXY
// ==========================================
//
// Required when deployed behind a reverse proxy.
// This allows rate limiting to correctly identify
// the original client IP.
//
// ==========================================

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// ==========================================
// HELMET
// ==========================================

app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);

// ==========================================
// CORS
// ==========================================

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : ["http://localhost:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without Origin header.
      // This is useful for Postman and server-to-server requests.

      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origin is not allowed by CORS"));
    },

    credentials: true,

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ==========================================
// REQUEST BODY LIMITS
// ==========================================

app.use(
  express.json({
    limit: "1mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  }),
);

// ==========================================
// COOKIE PARSER
// ==========================================

app.use(cookieParser());

// ==========================================
// RESPONSE COMPRESSION
// ==========================================

app.use(compression());

// ==========================================
// GLOBAL RATE LIMITER
// ==========================================

const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 300,

  standardHeaders: true,

  legacyHeaders: false,

  message: {
    success: false,
    code: "RATE_LIMIT_EXCEEDED",
    message: "Too many requests from this IP. Please try again later.",
  },
});

app.use(globalRateLimiter);

// ==========================================
// REQUEST LOGGING
// ==========================================

if (process.env.NODE_ENV !== "test") {
  app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
}

// ==========================================
// ROUTES
// ==========================================

const routes = require("./routes");

app.use("/api/v1", routes);

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================
//
// Keep your EXISTING errorMiddleware.
// It already handles AppError, Mongoose,
// duplicate key, CastError, Multer, etc.
//
// ==========================================

const errorMiddleware = require("./middleware/errorMiddleware");

app.use(errorMiddleware);

// ==========================================
// EXPORT APP
// ==========================================

module.exports = app;
