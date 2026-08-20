const brandService = require("../services/brands.service");

class BrandController {
  async createBrand(req, res, next) {
    try {
      const result = await brandService.createBrand({
        ...req.body,
        createdBy: req.user._id,
      });

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAllBrands(req, res, next) {
    try {
      const result = await brandService.getAllBrands();
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getBrandById(req, res, next) {
    try {
      const result = await brandService.getBrandById(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateBrand(req, res, next) {
    try {
      const result = await brandService.updateBrand(req.params.id, {
        ...req.body,
        updatedBy: req.user._id,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async deleteBrand(req, res, next) {
    try {
      const result = await brandService.deleteBrand(req.params.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new BrandController();
