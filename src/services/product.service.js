const ProductRepository = require("../repositories/product.repository");
const CategoryRepository = require("../repositories/category.repository");
const SubCategoryRepository = require("../repositories/subCategory.repository");
const BrandRepository = require("../repositories/brands.repository");

const {
  uploadToCloudinary,
  deleteFromCloudinary,
} = require("../utils/cloudinary");

class ProductService {
  // ==========================================
  // SLUG GENERATOR
  // ==========================================

  generateSlug(name) {
    return name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  // ==========================================
  // CREATE PRODUCT
  // ==========================================

  async createProduct(productData, files = {}, userId) {
    // ==========================================
    // CHECK SKU
    // ==========================================

    const existingProduct = await ProductRepository.findBySKU(productData.sku);

    if (existingProduct) {
      throw new Error("Product SKU already exists");
    }

    // ==========================================
    // CHECK CATEGORY
    // ==========================================

    const category = await CategoryRepository.findById(productData.category);

    if (!category) {
      throw new Error("Category not found");
    }

    // ==========================================
    // CHECK SUBCATEGORY
    // ==========================================

    const subCategory = await SubCategoryRepository.findById(
      productData.subCategory,
    );

    if (!subCategory) {
      throw new Error("SubCategory not found");
    }

    const subCategoryCategoryId =
      subCategory.category?._id || subCategory.category;

    if (String(subCategoryCategoryId) !== String(category._id)) {
      throw new Error("SubCategory does not belong to the selected Category");
    }

    // ==========================================
    // CHECK BRAND
    // ==========================================

    const brand = await BrandRepository.findById(productData.brand);

    if (!brand) {
      throw new Error("Brand not found");
    }

    // ==========================================
    // GENERATE SLUG
    // ==========================================

    const slug = this.generateSlug(productData.name);

    const existingSlug = await ProductRepository.findBySlug(slug);

    if (existingSlug) {
      throw new Error("A product with this name already exists");
    }

    // ==========================================
    // CLOUDINARY TRACKING
    // ==========================================

    const uploadedImages = [];

    let uploadedThumbnail = null;

    try {
      // ==========================================
      // UPLOAD THUMBNAIL
      // ==========================================

      if (files.thumbnail?.[0]) {
        const result = await uploadToCloudinary(
          files.thumbnail[0].buffer,
          "jkmusics/products/thumbnails",
        );

        uploadedThumbnail = {
          url: result.url,
          publicId: result.publicId,
        };
      }

      // ==========================================
      // UPLOAD PRODUCT IMAGES
      // ==========================================

      if (files.images?.length > 0) {
        for (const file of files.images) {
          const result = await uploadToCloudinary(
            file.buffer,
            "jkmusics/products",
          );

          uploadedImages.push({
            url: result.url,
            publicId: result.publicId,
            alt: productData.name,
          });
        }
      }

      // ==========================================
      // CREATE PRODUCT
      // ==========================================

      const stock = productData.inventory?.stock || 0;

      const newProduct = await ProductRepository.create({
        ...productData,

        slug,

        thumbnail: uploadedThumbnail || {
          url: "",
          publicId: "",
        },

        images: uploadedImages,

        inventory: {
          stock,
          soldCount: 0,
          inStock: stock > 0,
        },

        createdBy: userId,
        updatedBy: userId,
      });

      return {
        success: true,
        message: "Product created successfully",
        data: newProduct,
      };
    } catch (error) {
      // ==========================================
      // CLEANUP UPLOADED PRODUCT IMAGES
      // ==========================================

      for (const image of uploadedImages) {
        try {
          await deleteFromCloudinary(image.publicId);
        } catch (deleteError) {
          console.error(
            "Failed to cleanup Cloudinary image:",
            deleteError.message,
          );
        }
      }

      // ==========================================
      // CLEANUP UPLOADED THUMBNAIL
      // ==========================================

      if (uploadedThumbnail?.publicId) {
        try {
          await deleteFromCloudinary(uploadedThumbnail.publicId);
        } catch (deleteError) {
          console.error(
            "Failed to cleanup Cloudinary thumbnail:",
            deleteError.message,
          );
        }
      }

      throw error;
    }
  }

  // ==========================================
  // GET PRODUCT BY ID
  // ==========================================

  async getProductById(productId) {
    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    return {
      success: true,
      message: "Product fetched successfully",
      data: product,
    };
  }

  // ==========================================
  // GET ALL PRODUCTS
  // ==========================================

  async getAllProducts(filter = {}) {
    const products = await ProductRepository.findAll(filter);

    return {
      success: true,
      message: "Products fetched successfully",
      data: products,
    };
  }

  // ==========================================
  // GET PRODUCT BY SLUG
  // ==========================================

  async getProductBySlug(slug) {
    const product = await ProductRepository.findBySlug(slug);

    if (!product) {
      throw new Error("Product not found");
    }

    return {
      success: true,
      message: "Product fetched successfully",
      data: product,
    };
  }

  // ==========================================
  // GET BY CATEGORY
  // ==========================================

  async getProductsByCategory(categoryId) {
    const products = await ProductRepository.findByCategory(categoryId);

    return {
      success: true,
      message: "Products fetched successfully",
      data: products,
    };
  }

  // ==========================================
  // GET BY SUBCATEGORY
  // ==========================================

  async getProductsBySubCategory(subCategoryId) {
    const products = await ProductRepository.findBySubCategory(subCategoryId);

    return {
      success: true,
      message: "Products fetched successfully",
      data: products,
    };
  }

  // ==========================================
  // GET BY BRAND
  // ==========================================

  async getProductsByBrand(brandId) {
    const products = await ProductRepository.findByBrand(brandId);

    return {
      success: true,
      message: "Products fetched successfully",
      data: products,
    };
  }

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  async updateProduct(productId, productData, files = {}, userId) {
    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    // ==========================================
    // SKU CHANGE PROTECTION
    // ==========================================

    if (
      productData.sku &&
      productData.sku.trim().toUpperCase() !== product.sku
    ) {
      const existingSKU = await ProductRepository.findBySKU(productData.sku);

      if (existingSKU && String(existingSKU._id) !== String(productId)) {
        throw new Error("Another product already uses this SKU");
      }
    }

    // ==========================================
    // CHECK CATEGORY
    // ==========================================

    if (productData.category) {
      const category = await CategoryRepository.findById(productData.category);

      if (!category) {
        throw new Error("Category not found");
      }
    }

    // ==========================================
    // CHECK SUBCATEGORY
    // ==========================================

    if (productData.subCategory) {
      const subCategory = await SubCategoryRepository.findById(
        productData.subCategory,
      );

      if (!subCategory) {
        throw new Error("SubCategory not found");
      }

      const categoryId =
        productData.category || product.category?._id || product.category;

      const subCategoryCategoryId =
        subCategory.category?._id || subCategory.category;

      if (String(subCategoryCategoryId) !== String(categoryId)) {
        throw new Error("SubCategory does not belong to the selected Category");
      }
    }

    // ==========================================
    // CHECK BRAND
    // ==========================================

    if (productData.brand) {
      const brand = await BrandRepository.findById(productData.brand);

      if (!brand) {
        throw new Error("Brand not found");
      }
    }

    // ==========================================
    // SLUG UPDATE
    // ==========================================

    if (productData.name && productData.name !== product.name) {
      const slug = this.generateSlug(productData.name);

      const existingSlug = await ProductRepository.findBySlug(slug);

      if (existingSlug && String(existingSlug._id) !== String(productId)) {
        throw new Error("Another product already uses this name");
      }

      productData.slug = slug;
    }

    // ==========================================
    // CLOUDINARY TRACKING
    // ==========================================

    const newlyUploadedImages = [];

    let newlyUploadedThumbnail = null;

    try {
      // ==========================================
      // UPLOAD NEW THUMBNAIL
      // ==========================================

      if (files.thumbnail?.[0]) {
        const result = await uploadToCloudinary(
          files.thumbnail[0].buffer,
          "jkmusics/products/thumbnails",
        );

        newlyUploadedThumbnail = {
          url: result.url,
          publicId: result.publicId,
        };

        productData.thumbnail = newlyUploadedThumbnail;
      }

      // ==========================================
      // UPLOAD NEW PRODUCT IMAGES
      // ==========================================

      if (files.images?.length > 0) {
        for (const file of files.images) {
          const result = await uploadToCloudinary(
            file.buffer,
            "jkmusics/products",
          );

          newlyUploadedImages.push({
            url: result.url,
            publicId: result.publicId,
            alt: productData.name || product.name,
          });
        }

        productData.images = [
          ...(product.images || []),
          ...newlyUploadedImages,
        ];
      }

      // ==========================================
      // UPDATE DATABASE
      // ==========================================

      productData.updatedBy = userId;

      const updatedProduct = await ProductRepository.update(
        productId,
        productData,
      );

      if (!updatedProduct) {
        throw new Error("Failed to update product");
      }

      // ==========================================
      // DELETE OLD THUMBNAIL
      // ONLY AFTER DATABASE UPDATE SUCCEEDS
      // ==========================================

      if (
        newlyUploadedThumbnail &&
        product.thumbnail?.publicId &&
        product.thumbnail.publicId !== newlyUploadedThumbnail.publicId
      ) {
        try {
          await deleteFromCloudinary(product.thumbnail.publicId);
        } catch (deleteError) {
          console.error("Failed to delete old thumbnail:", deleteError.message);
        }
      }

      return {
        success: true,
        message: "Product updated successfully",
        data: updatedProduct,
      };
    } catch (error) {
      // ==========================================
      // CLEANUP NEWLY UPLOADED IMAGES
      // ==========================================

      for (const image of newlyUploadedImages) {
        try {
          await deleteFromCloudinary(image.publicId);
        } catch (deleteError) {
          console.error(
            "Failed to cleanup uploaded image:",
            deleteError.message,
          );
        }
      }

      // ==========================================
      // CLEANUP NEW THUMBNAIL
      // ==========================================

      if (newlyUploadedThumbnail?.publicId) {
        try {
          await deleteFromCloudinary(newlyUploadedThumbnail.publicId);
        } catch (deleteError) {
          console.error(
            "Failed to cleanup uploaded thumbnail:",
            deleteError.message,
          );
        }
      }

      throw error;
    }
  }

  // ==========================================
  // UPDATE PRODUCT THUMBNAIL
  // ==========================================

  async updateProductThumbnail(productId, file, userId) {
    // ==========================================
    // FIND PRODUCT
    // ==========================================

    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    if (!file) {
      throw new Error("Thumbnail image is required");
    }

    let newThumbnail;

    try {
      // ==========================================
      // UPLOAD NEW THUMBNAIL
      // ==========================================

      const result = await uploadToCloudinary(
        file.buffer,
        "jkmusics/products/thumbnails",
      );

      newThumbnail = {
        url: result.url,
        publicId: result.publicId,
      };

      // ==========================================
      // SAVE NEW THUMBNAIL IN DATABASE
      // ==========================================

      const oldThumbnailPublicId = product.thumbnail?.publicId;

      product.thumbnail = newThumbnail;
      product.updatedBy = userId;

      await product.save();

      // ==========================================
      // DELETE OLD THUMBNAIL
      // ONLY AFTER DATABASE SAVE SUCCEEDS
      // ==========================================

      if (oldThumbnailPublicId) {
        try {
          await deleteFromCloudinary(oldThumbnailPublicId);
        } catch (error) {
          console.error("Failed to delete old thumbnail:", error.message);
        }
      }

      return {
        success: true,
        message: "Product thumbnail updated successfully",
        data: product,
      };
    } catch (error) {
      // ==========================================
      // CLEANUP NEW THUMBNAIL IF DATABASE UPDATE FAILS
      // ==========================================

      if (newThumbnail?.publicId) {
        try {
          await deleteFromCloudinary(newThumbnail.publicId);
        } catch (deleteError) {
          console.error(
            "Failed to cleanup new thumbnail:",
            deleteError.message,
          );
        }
      }

      throw error;
    }
  }

  // ==========================================
  // DELETE SINGLE PRODUCT IMAGE
  // ==========================================

  async deleteProductImage(productId, imageId) {
    // ==========================================
    // FIND PRODUCT
    // ==========================================

    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    // ==========================================
    // FIND IMAGE
    // ==========================================

    const image = product.images.id(imageId);

    if (!image) {
      throw new Error("Product image not found");
    }

    // ==========================================
    // DELETE FROM CLOUDINARY
    // ==========================================

    if (image.publicId) {
      await deleteFromCloudinary(image.publicId);
    }

    // ==========================================
    // REMOVE FROM PRODUCT
    // ==========================================

    product.images.pull(imageId);

    await product.save();

    return {
      success: true,
      message: "Product image deleted successfully",
      data: product,
    };
  }

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  async deleteProduct(productId) {
    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    const deletedProduct = await ProductRepository.delete(productId);

    if (!deletedProduct) {
      throw new Error("Failed to delete product");
    }

    // ==========================================
    // DELETE THUMBNAIL FROM CLOUDINARY
    // ==========================================

    if (product.thumbnail?.publicId) {
      try {
        await deleteFromCloudinary(product.thumbnail.publicId);
      } catch (error) {
        console.error(
          "Failed to delete thumbnail from Cloudinary:",
          error.message,
        );
      }
    }

    // ==========================================
    // DELETE PRODUCT IMAGES FROM CLOUDINARY
    // ==========================================

    for (const image of product.images || []) {
      if (image.publicId) {
        try {
          await deleteFromCloudinary(image.publicId);
        } catch (error) {
          console.error(
            "Failed to delete product image from Cloudinary:",
            error.message,
          );
        }
      }
    }

    return {
      success: true,
      message: "Product deleted successfully",
      data: deletedProduct,
    };
  }

  // ==========================================
  // ADJUST INVENTORY
  // ==========================================

  async adjustInventory(productId, quantity, userId) {
    if (!Number.isInteger(quantity)) {
      throw new Error("Inventory adjustment must be an integer");
    }

    if (quantity === 0) {
      throw new Error("Inventory adjustment cannot be zero");
    }

    const product = await ProductRepository.findById(productId);

    if (!product) {
      throw new Error("Product not found");
    }

    if (quantity < 0 && product.inventory.stock < Math.abs(quantity)) {
      throw new Error("Insufficient stock for this adjustment");
    }

    const updatedProduct = await ProductRepository.adjustStock(
      productId,
      quantity,
    );

    if (!updatedProduct) {
      throw new Error("Failed to update inventory");
    }

    return {
      success: true,
      message: "Inventory updated successfully",
      data: {
        product: updatedProduct,
        adjustment: quantity,
        updatedBy: userId,
      },
    };
  }
}

module.exports = new ProductService();
