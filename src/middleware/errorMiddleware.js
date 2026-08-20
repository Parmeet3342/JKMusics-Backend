const AppError = require("../utils/AppError");

const errorMiddleware = (err, req, res, next) => {
  console.error("ERROR:", {
    message: err.message,
    stack: process.env.NODE_ENV === "production" ? undefined : err.stack,
    path: req.originalUrl,
    method: req.method,
  });

  // APP ERROR

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
    });
  }

  // MONGOOSE VALIDATION ERROR

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      code: "VALIDATION_ERROR",
      message: "Validation failed",
      errors: Object.values(err.errors).map((error) => error.message),
    });
  }

  // MONGOOSE CAST ERROR

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      code: "INVALID_ID",
      message: "Invalid resource ID",
    });
  }

  // DUPLICATE KEY ERROR

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0];

    return res.status(409).json({
      success: false,
      code: "DUPLICATE_RESOURCE",
      message: field ? `${field} already exists` : "Duplicate resource",
    });
  }

  // MULTER ERRORS

  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      code: "FILE_UPLOAD_ERROR",
      message: err.message,
    });
  }

  // UNKNOWN ERROR

  return res.status(500).json({
    success: false,
    code: "INTERNAL_SERVER_ERROR",
    message:
      process.env.NODE_ENV === "production"
        ? "Something went wrong"
        : err.message,
  });
};

module.exports = errorMiddleware;
