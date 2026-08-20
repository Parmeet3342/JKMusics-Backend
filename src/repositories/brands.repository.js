const Brands = require("../models/brands");

class BrandRepository {
  async create(brandData) {
    return await Brands.create(brandData);
  }

  async findById(id) {
    return await Brands.findById(id);
  }

  async findByName(name) {
    return await Brands.findOne({
      name: new RegExp(`^${name}$`, "i"),
    });
  }

  async findAll(filter = {}) {
    return await Brands.find(filter).sort({
      sortOrder: 1,
      createdAt: -1,
    });
  }

  async findBySlug(slug) {
    return await Brands.findOne({ slug });
  }

  async update(id, updateData) {
    return await Brands.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id) {
    return await Brands.findByIdAndDelete(id);
  }
}

module.exports = new BrandRepository();
