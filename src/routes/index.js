const express = require("express");

const router = express.Router();

const categoryRoutes = require("./category.routes");

const subCategoryRoutes = require("./subCategory.routes");

const authRoutes = require("./auth.routes");

const brandRoutes = require("./brands.routes");

const productRoutes = require("./product.routes");

const testRoutes = require("./test.routes");

const cartRoutes = require("./cart.routes");

const orderRoutes = require("./order.routes");

const paymentRoutes = require("./payment.routes");

router.get("/", (req, res) => {
  console.log("GET / request received");

  res.json({
    success: true,
    message: "Welcome to JKMusics API",
  });
});

router.use("/test", testRoutes);

// Auth Routes

router.use("/auth", authRoutes);

// Category Routes

router.use("/category", categoryRoutes);

// SubCategory Routes

router.use("/subCategory", subCategoryRoutes);

// Brands Routes

router.use("/brands", brandRoutes);

// Product Routes

router.use("/product", productRoutes);

// Cart Routes

router.use("/cart", cartRoutes);

// Order Routes

router.use("/order", orderRoutes);

// Payment Routes

router.use("/payment", paymentRoutes);

module.exports = router;
