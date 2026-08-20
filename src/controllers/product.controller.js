const ProductService = require("../services/product.service");

class ProductController {
  // ==========================================
  // CREATE PRODUCT
  // ==========================================

  async createProduct(req, res, next) {
    try {
      const result = await ProductService.createProduct(
        req.body,
        req.files || {},
        req.user._id,
      );

      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // GET PRODUCT BY ID
  // ==========================================

  async getProductById(req, res, next) {
    try {
      const result = await ProductService.getProductById(req.params.id);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // GET ALL PRODUCTS
  // ==========================================

  async getAllProducts(req, res, next) {
    try {
      const result = await ProductService.getAllProducts();

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  async updateProduct(req, res, next) {
    try {
      const result = await ProductService.updateProduct(
        req.params.id,
        req.body,
        req.files || {},
        req.user._id,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // UPDATE PRODUCT THUMBNAIL
  // ==========================================

  async updateProductThumbnail(req, res, next) {
    try {
      const result = await ProductService.updateProductThumbnail(
        req.params.productId,
        req.file,
        req.user._id,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // DELETE SINGLE PRODUCT IMAGE
  // ==========================================

  async deleteProductImage(req, res, next) {
    try {
      const result = await ProductService.deleteProductImage(
        req.params.productId,
        req.params.imageId,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  async deleteProduct(req, res, next) {
    try {
      const result = await ProductService.deleteProduct(req.params.id);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // GET PRODUCTS BY CATEGORY
  // ==========================================

  async getProductByCategory(req, res, next) {
    try {
      const result = await ProductService.getProductsByCategory(
        req.params.categoryId,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // GET PRODUCTS BY SUBCATEGORY
  // ==========================================

  async getProductBySubCategory(req, res, next) {
    try {
      const result = await ProductService.getProductsBySubCategory(
        req.params.subCategoryId,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // GET PRODUCTS BY BRAND
  // ==========================================

  async getProductByBrand(req, res, next) {
    try {
      const result = await ProductService.getProductsByBrand(
        req.params.brandId,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // ADJUST INVENTORY - ADMIN
  // ==========================================

  async adjustInventory(req, res, next) {
    try {
      const result = await ProductService.adjustInventory(
        req.params.productId,
        req.body.quantity,
        req.user._id,
      );

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProductController();
