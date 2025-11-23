import Category from '../models/Category.js';
import { AppError, asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';
import { logActivity } from '../util/activityLog.js';

class CategoryController {
  static getAll = asyncHandler(async (req, res) => {
    const categories = await Category.findAll();
    return successResponse(res, 200, categories);
  });

  static getById = asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return errorResponse(res, 404, 'Category not found');
    }
    return successResponse(res, 200, category);
  });

  static create = asyncHandler(async (req, res) => {
    const { name, slug, parent_id } = req.body;

    if (!name || !slug) {
      return errorResponse(res, 400, 'Name and slug are required');
    }

    if (parent_id) {
      const parent = await Category.findById(parent_id);
      if (!parent) {
        return errorResponse(res, 404, 'Parent category not found');
      }
    }

    const category = await Category.create({ name, slug, parent_id });
    await logActivity(req.user.id, 'CREATE_CATEGORY', { categoryId: category.id, name: category.name });
    return successResponse(res, 201, category, 'Category created successfully');
  });

  static update = asyncHandler(async (req, res) => {
    const existing = await Category.findById(req.params.id);
    if (!existing) {
      return errorResponse(res, 404, 'Category not found');
    }

    if (req.body.parent_id && parseInt(req.body.parent_id) === parseInt(req.params.id)) {
      return errorResponse(res, 400, 'Category cannot be its own parent');
    }

    if (req.body.parent_id) {
      const parent = await Category.findById(req.body.parent_id);
      if (!parent) {
        return errorResponse(res, 404, 'Parent category not found');
      }
    }

    const category = await Category.update(req.params.id, req.body);
    await logActivity(req.user.id, 'UPDATE_CATEGORY', { categoryId: category.id, name: category.name });
    return successResponse(res, 200, category, 'Category updated successfully');
  });

  static delete = asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return errorResponse(res, 404, 'Category not found');
    }

    if (await Category.hasChildren(req.params.id)) {
      return errorResponse(res, 400, 'Cannot delete category with subcategories');
    }

    if (await Category.hasProducts(req.params.id)) {
      return errorResponse(res, 400, 'Cannot delete category with products. Remove products first or reassign them.');
    }

    await Category.delete(req.params.id);
    await logActivity(req.user.id, 'DELETE_CATEGORY', { categoryId: category.id, name: category.name });
    return successResponse(res, 200, null, 'Category deleted successfully');
  });
}

export default CategoryController;

