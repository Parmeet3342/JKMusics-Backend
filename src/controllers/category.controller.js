const categoryService = require("../services/category.service");

// Create Category

const createCategory = async (req, res, next) => {
  try {
    const result = await categoryService.createCategory(req.body);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// Get All Categories

const getAllCategories = async (req, res, next) => {
  try {
    const allCategories = await categoryService.getAllCategories();

    return res.status(200).json(allCategories);
  } catch (error) {
    next(error);
  }
};

//Get Category By ID

const getCategoryById = async (req, res, next) => {
  try {
    const categories = await categoryService.getCategoryById(req.body);

    return res.status(200).json(categories);
  } catch (error) {
    next(error);
  }
};

//Update Category

const updateCategory = async (req, res, next) => {
  try {
    const result = await categoryService.updateCategory(
      req.params.id,
      req.body,
    );

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

// Delete Category

const deleteCategory = async (req, res, next) => {
  try {
    const result = await categoryService.deleteCategory(req.params.id);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
