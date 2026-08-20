const SubCategory = require("../models/subCategory");

class SubCategoryRepository {
  async create(subCategoryData) {
    return await SubCategory.create(subCategoryData);
  }

  async findById(id) {
    return await SubCategory.findById(id).populate("category", "name slug");
  }

  async findByNameAndCategory(name, categoryId) {
    return await SubCategory.findOne({
      name,
      category: categoryId,
    });
  }

  async findBySlug(slug) {
    return await SubCategory.findOne({ slug });
  }

  async findAll(filter = {}) {
    return await SubCategory.find(filter)
      .populate("category", "name slug")
      .sort({
        sortOrder: 1,
        createdAt: -1,
      });
  }

  async findByCategory(catgeoryId) {
    return await SubCategory.find({
      category: catgeoryId,
      isActive: true,
    }).sort({
      sortOrder: 1,
    });
  }

  async update(id, updateData) {
    return await SubCategory.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async softDelete(id) {
    return await SubCategory.findByIdAndUpdate(
      id,
      {
        isActive: false,
      },
      {
        new: true,
      },
    );
  }
}

module.exports = new SubCategoryRepository();
