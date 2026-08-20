const categoryRepository = require('../repositories/category.repository')
const slugify = require("slugify");

class CategoryService{

    async createCategory(categoryData){

        // const slug = slugify(categoryData.name, {
        //     lower: true,
        //     strict: true
        // });
        
        const existingCategory = await categoryRepository.findByName(categoryData.name)

        if(existingCategory){
            throw new Error('Category Already Exists')
        }

        // categoryData.slug = slug;

        const newCategory = await categoryRepository.create(categoryData)

        return {
            success:true,
            message:'Category Created Successfully',
            data:newCategory
        }
    }

    async getAllCategories(){
        const allCategoies = await categoryRepository.findAll({
            isActive:true
        })

        return {
            success:true,
            message:'Categories fetched successfully',
            data:allCategoies
        }
    }

    /**
   * Get Category By ID
   */


    async getCategoryById(id){

        const category = await categoryRepository.findById(id)

        if(!category){
            throw new Error('Category not found')
        }

        return{
            success:true,
            message:'Category fetched successfully',
            data:category
        }
    }

    /**
   * Update Category
   */

    async updateCategory(id,updateData){

        const category = await categoryRepository.update(id,updateData)

        if(!category){
            throw new Error('Category not found')
        }

        return{
            success:true,
            message:'Category updated successfully',
            data:category
        }
    }

    /**
   * Delete Category
   */

    async deleteCategory(id){
        const category = await categoryRepository.delete(id)

        if(!category){
            throw new Error('Category not found')
        }

        return{
            success:true,
            message:'Catgeory deleted successfully',
            data:category
        }
    }
}

module.exports = new CategoryService();