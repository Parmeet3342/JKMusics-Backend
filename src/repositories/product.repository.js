const Product = require("../models/product");

class ProductRepository {
  async reduceStock(productId, quantity, session = null) {
    let query = Product.findOneAndUpdate(
      {
        _id: productId,
        isActive: true,
        "inventory.inStock": true,
        "inventory.stock": { $gte: quantity },
      },
      [
        {
          $set: {
            "inventory.stock": {
              $subtract: ["$inventory.stock", quantity],
            },

            "inventory.soldCount": {
              $add: ["$inventory.soldCount", quantity],
            },
          },
        },
        {
          $set: {
            "inventory.inStock": {
              $gt: ["$inventory.stock", 0],
            },
          },
        },
      ],
      {
        new: true,
        updatePipeline: true,
      },
    );

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  // RESTORE STOCK

  async restoreStock(productId, quantity, session = null) {
    let query = Product.findOneAndUpdate(
      {
        _id: productId,
        "inventory.soldCount": { $gte: quantity },
      },
      [
        {
          $set: {
            "inventory.stock": {
              $add: ["$inventory.stock", quantity],
            },

            "inventory.soldCount": {
              $subtract: ["$inventory.soldCount", quantity],
            },
          },
        },
        {
          $set: {
            "inventory.inStock": {
              $gt: ["$inventory.stock", 0],
            },
          },
        },
      ],
      {
        new: true,
        updatePipeline: true,
      },
    );

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  // CREATE

  async create(productData) {
    return await Product.create(productData);
  }

  // FIND BY ID

  async findById(id, session = null) {
    let query = Product.findById(id)
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo");

    if (session) {
      query = query.session(session);
    }

    return await query;
  }

  // FIND ALL

  async findAll(filter = {}) {
    return await Product.find(filter)
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo")
      .sort({
        createdAt: -1,
      });
  }

  // FIND BY SLUG

  async findBySlug(slug) {
    return await Product.findOne({ slug })
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo");
  }

  // FIND BY SKU

  async findBySKU(sku) {
    return await Product.findOne({
      sku: sku.trim().toUpperCase(),
    });
  }

  // UPDATE

  async update(id, updateData) {
    return await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo");
  }

  // DELETE

  async delete(id) {
    return await Product.findByIdAndDelete(id);
  }

  // FIND BY CATEGORY

  async findByCategory(categoryId) {
    return await Product.find({
      category: categoryId,
      isActive: true,
    })
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo")
      .sort({
        createdAt: -1,
      });
  }

  // FIND BY SUBCATEGORY

  async findBySubCategory(subCategoryId) {
    return await Product.find({
      subCategory: subCategoryId,
      isActive: true,
    })
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo")
      .sort({
        createdAt: -1,
      });
  }

  // FIND BY BRAND

  async findByBrand(brandId) {
    return await Product.find({
      brand: brandId,
      isActive: true,
    })
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo")
      .sort({
        createdAt: -1,
      });
  }

  // ADJUST INVENTORY STOCK - ADMIN

  async adjustStock(productId, quantity) {
    return await Product.findOneAndUpdate(
      {
        _id: productId,
        "inventory.stock": {
          $gte: quantity < 0 ? Math.abs(quantity) : 0,
        },
      },
      [
        {
          $set: {
            "inventory.stock": {
              $add: ["$inventory.stock", quantity],
            },
          },
        },
        {
          $set: {
            "inventory.inStock": {
              $gt: ["$inventory.stock", 0],
            },
          },
        },
      ],
      {
        new: true,
        updatePipeline: true,
      },
    )
      .populate("category", "name slug")
      .populate("subCategory", "name slug category")
      .populate("brand", "name slug logo");
  }
}

module.exports = new ProductRepository();
