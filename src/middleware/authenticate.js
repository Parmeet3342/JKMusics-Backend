const { verifyToken } = require("../utils/jwt");
const userRepository = require("../repositories/user.repository");
const AppError = require("../utils/AppError");

// AUTHENTICATE USER

const authenticate = async (req, res, next) => {
  try {
    let token = null;

    // 1. CHECK HTTP-ONLY COOKIE

    if (req.cookies?.token) {
      token = req.cookies.token;
    }

    // 2. CHECK AUTHORIZATION HEADER

    const authHeader = req.headers.authorization;

    if (!token && authHeader) {
      const parts = authHeader.trim().split(/\s+/);

      if (parts.length !== 2 || parts[0] !== "Bearer") {
        throw new AppError(
          "Invalid authorization header format",
          401,
          "INVALID_AUTH_HEADER",
        );
      }

      token = parts[1];
    }

    // 3. TOKEN MISSING

    if (!token) {
      throw new AppError(
        "Authentication token is required",
        401,
        "TOKEN_MISSING",
      );
    }

    // 4. VERIFY TOKEN

    const payload = verifyToken(token);

    if (!payload?.id) {
      throw new AppError("Invalid authentication token", 401, "INVALID_TOKEN");
    }

    // 5. FIND USER FROM DATABASE

    const user = await userRepository.findById(payload.id);

    if (!user) {
      throw new AppError("User account not found", 401, "USER_NOT_FOUND");
    }

    // 6. CHECK ACTIVE ACCOUNT

    if (user.isActive === false) {
      throw new AppError("Your account is inactive", 403, "ACCOUNT_INACTIVE");
    }

    // 7. CHECK BLOCKED ACCOUNT

    if (user.isBlocked) {
      throw new AppError(
        "Your account has been blocked",
        403,
        "ACCOUNT_BLOCKED",
      );
    }

    // 8. ATTACH USER TO REQUEST

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};

// ADMIN AUTHORIZATION

const isAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(
        "Authentication required",
        401,
        "AUTHENTICATION_REQUIRED",
      );
    }

    if (req.user.role !== "admin") {
      throw new AppError(
        "This is a protected route for administrators",
        403,
        "ADMIN_ACCESS_REQUIRED",
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

// CUSTOMER AUTHORIZATION

const isCustomer = (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(
        "Authentication required",
        401,
        "AUTHENTICATION_REQUIRED",
      );
    }

    if (req.user.role !== "customer") {
      throw new AppError(
        "This is a protected route for customers",
        403,
        "CUSTOMER_ACCESS_REQUIRED",
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  authenticate,
  isAdmin,
  isCustomer,
};
