const SubCategoryService = require("../services/subCategory.service");

const createSubCategory = async (req, res, next) => {
  try {
    const result = await SubCategoryService.createSubCategory({
      ...req.body,
      createdBy: req.user.id,
      updatedBy: req.user.id,
    });

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const findAllSubCategories = async (req, res, next) => {
  try {
    const result = await SubCategoryService.getAllSubCategories();

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const getSubCategoryById = async (req, res, next) => {
  try {
    const result = await SubCategoryService.getSubCategoryById(req.params.id);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const getSubCategoriesByCategory = async (req, res, next) => {
  try {
    const result = await SubCategoryService.getSubCategoriesByCategory(
      req.params.categoryId,
    );

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const updateSubCategory = async (req, res, next) => {
  try {
    const result = await SubCategoryService.updateSubCategory(req.params.id, {
      ...req.body,
      updatedBy: req.user.id,
    });

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

const deleteSubCategory = async (req, res, next) => {
  try {
    const result = await SubCategoryService.deleteSubCategory(req.params.id);

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSubCategory,
  findAllSubCategories,
  getSubCategoryById,
  getSubCategoriesByCategory,
  updateSubCategory,
  deleteSubCategory,
};
