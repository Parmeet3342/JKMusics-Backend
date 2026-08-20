const SubCategoryRepository = require("../repositories/subCategory.repository");
const CategoryRepository = require("../repositories/category.repository");

class SubCategoryService {
  async createSubCategory(subCategoryData) {
    const category = await CategoryRepository.findById(
      subCategoryData.category,
    );

    if (!category) {
      throw new Error("Category not found");
    }

    const existingSubCategory =
      await SubCategoryRepository.findByNameAndCategory(
        subCategoryData.name,
        subCategoryData.category,
      );

    if (existingSubCategory) {
      throw new Error("SubCategory already exists");
    }

    const newSubCategory = await SubCategoryRepository.create(subCategoryData);

    return {
      success: true,
      message: "SubCategory created successfully",
      data: newSubCategory,
    };
  }

  async getAllSubCategories() {
    const subCategories = await SubCategoryRepository.findAll({
      isActive: true,
    });

    return {
      success: true,
      message: "SubCategories fetched successfully",
      data: subCategories,
    };
  }

  async getSubCategoryById(id) {
    const subCategory = await SubCategoryRepository.findById(id);

    if (!subCategory) {
      throw new Error("SubCategory not found");
    }

    return {
      success: true,
      message: "SubCategory fetched successfully",
      data: subCategory,
    };
  }

  async getSubCategoriesByCategory(categoryId) {
    const subCategories =
      await SubCategoryRepository.findByCategory(categoryId);

    return {
      success: true,
      message: "SubCategories fetched successfully",
      data: subCategories,
    };
  }

  async updateSubCategory(id, updateData) {
    const updated = await SubCategoryRepository.update(id, updateData);

    if (!updated) {
      throw new Error("SubCategory not found");
    }

    return {
      success: true,
      message: "SubCategory updated successfully",
      data: updated,
    };
  }

  async deleteSubCategory(id) {
    const deleted = await SubCategoryRepository.softDelete(id);

    if (!deleted) {
      throw new Error("SubCategory not found");
    }

    return {
      success: true,
      message: "SubCategory deleted successfully",
      data: deleted,
    };
  }
}

module.exports = new SubCategoryService();
