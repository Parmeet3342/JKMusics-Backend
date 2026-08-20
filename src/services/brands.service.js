const BrandsRepository = require("../repositories/brands.repository");

class BrandsService {
  async createBrand(brandData) {
    const existingBrand = await BrandsRepository.findByName(brandData.name);

    if (existingBrand) {
      throw new Error("Brand name already exists");
    }

    const newBrand = await BrandsRepository.create(brandData);

    return {
      success: true,
      message: "Brand created successfully",
      data: newBrand,
    };
  }

  async getAllBrands() {
    const brands = await BrandsRepository.findAll({
      isActive: true,
    });

    return {
      success: true,
      message: "All brands fetched successfully",
      data: brands,
    };
  }

  async getBrandById(id) {
    const brand = await BrandsRepository.findById(id);

    return {
      success: true,
      message: "Brand fetched successfully",
      data: brand,
    };
  }

  async updateBrand(id, updateData) {
    const brand = await BrandsRepository.update(id, updateData);

    if (!brand) {
      throw new Error("Brand not found");
    }

    return {
      success: true,
      message: "Brand updated succesfully",
      data: brand,
    };
  }

  async deleteBrand(id) {
    const brand = await brandRepository.delete(id);

    if (!brand) {
      throw new Error("Brand not found");
    }

    return {
      success: true,
      message: "Brand deleted successfully",
    };
  }
}

module.exports = new BrandsService();
