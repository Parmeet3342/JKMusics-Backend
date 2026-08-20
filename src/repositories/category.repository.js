const Category = require('../models/category')

class CategoryRepository{

    async create(CategoryData){
        return await Category.create(CategoryData);
    }

    async findAll(filter = {}){
        return (await Category.find(filter)).sort({sortOrder:1,createdAt:-1})
    }

    async findById(id){
        return await Category.findById(id);
    }

    async findBySlug(slug){
        return await Category.findOne({slug})
    }

    async findByName(name){
        return await Category.findOne({name})
    }

    async update(id,updateData){
        return await Category.findByIdAndUpdate(id, updateData,{
            new:true,
            runValidators:true,
        });
    }

    async delete(id){
        return await Category.findByIdAndDelete(id)
    }
}

module.exports = new CategoryRepository();