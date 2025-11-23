import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Label from '../models/Label.js';
import { AppError, asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';
import { logActivity } from '../util/activityLog.js';
import { queryOne } from '../util/dbHelper.js';

class ProductController {
  // Public: Get all active products
  static getProducts = asyncHandler(async (req, res) => {
    const { label, category, q, page = 1, limit = 20 } = req.query;

    let products;
    let total = 0;

    if (q || label || category) {
      // Search/filter mode
      products = await Product.search(q, { label, category });
      total = products.length;
    } else {
      // Normal listing
      const offset = (parseInt(page) - 1) * parseInt(limit);
      products = await Product.findAll({ is_active: 1, limit: parseInt(limit), offset });
      
      // Get total count
      const countResult = await queryOne('SELECT COUNT(*) as total FROM products WHERE is_active = 1');
      total = countResult?.total || 0;
    }

    const formattedProducts = products.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      stock: product.stock,
      image_url: product.image_url,
      created_at: product.created_at,
      updated_at: product.updated_at,
      labels: product.labels 
        ? product.labels.split(',').map(labelStr => {
            const [id, name, color] = labelStr.split(':');
            return { id: parseInt(id), name, color: color || null };
          })
        : [],
      category: product.category_id ? {
        id: product.category_id,
        name: product.category_name,
        slug: product.category_slug
      } : null
    }));

    return successResponse(res, 200, {
      products: formattedProducts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  });

  // Public: Get single product
  static getProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return errorResponse(res, 404, 'Product not found');
    }

    const formattedProduct = {
      id: product.id,
      name: product.name,
      description: product.description,
      price: parseFloat(product.price),
      stock: product.stock,
      image_url: product.image_url,
      created_at: product.created_at,
      updated_at: product.updated_at,
      labels: product.labels 
        ? product.labels.split(',').map(labelStr => {
            const [id, name, color] = labelStr.split(':');
            return { id: parseInt(id), name, color: color || null };
          })
        : [],
      category: product.category_id ? {
        id: product.category_id,
        name: product.category_name,
        slug: product.category_slug
      } : null
    };

    return successResponse(res, 200, formattedProduct);
  });

  // Admin: Get all products (including inactive)
  static getAllProducts = asyncHandler(async (req, res) => {
    const products = await Product.findAll({});

    const formattedProducts = products.map(product => ({
      ...product,
      price: parseFloat(product.price),
      category: product.category_id ? {
        id: product.category_id,
        name: product.category_name,
        slug: product.category_slug
      } : null,
      labels: product.labels 
        ? product.labels.split(',').map(labelStr => {
            const [id, name, color] = labelStr.split(':');
            return { id: parseInt(id), name, color: color || null };
          })
        : []
    }));

    return successResponse(res, 200, formattedProducts);
  });

  // Admin: Get single product
  static getProductAdmin = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id, true);
    if (!product) {
      return errorResponse(res, 404, 'Product not found');
    }

    const formattedProduct = {
      ...product,
      price: parseFloat(product.price),
      category: product.category_id ? {
        id: product.category_id,
        name: product.category_name,
        slug: product.category_slug
      } : null,
      labels: product.labels 
        ? product.labels.split(',').map(labelStr => {
            const [id, name, color] = labelStr.split(':');
            return { id: parseInt(id), name, color: color || null };
          })
        : []
    };

    return successResponse(res, 200, formattedProduct);
  });

  // Admin: Create product
  static createProduct = asyncHandler(async (req, res) => {
    const { name, description, price, stock, image_url, is_active, category_id } = req.body;

    if (!name || price === undefined) {
      return errorResponse(res, 400, 'Name and price are required');
    }

    if (category_id) {
      const category = await Category.findById(category_id);
      if (!category) {
        return errorResponse(res, 404, 'Category not found');
      }
    }

    const product = await Product.create({
      name,
      description,
      price,
      stock,
      image_url,
      is_active,
      category_id
    });

    await logActivity(req.user.id, 'CREATE_PRODUCT', { productId: product.id, name: product.name });

    return successResponse(res, 201, product, 'Product created successfully');
  });

  // Admin: Update product
  static updateProduct = asyncHandler(async (req, res) => {
    const existing = await Product.findById(req.params.id, true);
    if (!existing) {
      return errorResponse(res, 404, 'Product not found');
    }

    if (req.body.category_id !== undefined && req.body.category_id !== null) {
      const category = await Category.findById(req.body.category_id);
      if (!category) {
        return errorResponse(res, 404, 'Category not found');
      }
    }

    const product = await Product.update(req.params.id, req.body);

    await logActivity(req.user.id, 'UPDATE_PRODUCT', { productId: product.id, name: product.name });

    return successResponse(res, 200, product, 'Product updated successfully');
  });

  // Admin: Delete product (soft delete)
  static deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id, true);
    if (!product) {
      return errorResponse(res, 404, 'Product not found');
    }

    await Product.delete(req.params.id);

    await logActivity(req.user.id, 'DELETE_PRODUCT', { productId: product.id, name: product.name });

    return successResponse(res, 200, null, 'Product deactivated successfully');
  });

  // Admin: Assign label to product
  static assignLabel = asyncHandler(async (req, res) => {
    const { label_id } = req.body;

    if (!label_id) {
      return errorResponse(res, 400, 'label_id is required');
    }

    const product = await Product.findById(req.params.id, true);
    if (!product) {
      return errorResponse(res, 404, 'Product not found');
    }

    const label = await Label.findById(label_id);
    if (!label) {
      return errorResponse(res, 404, 'Label not found');
    }

    try {
      await Product.assignLabel(req.params.id, label_id);
      await logActivity(req.user.id, 'ASSIGN_LABEL_TO_PRODUCT', { 
        productId: parseInt(req.params.id), 
        labelId: label_id 
      });
      return successResponse(res, 201, null, 'Label assigned successfully');
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY' || error.errno === 1062) {
        return errorResponse(res, 400, 'Label already assigned to this product');
      }
      throw error;
    }
  });

  // Admin: Remove label from product
  static removeLabel = asyncHandler(async (req, res) => {
    const result = await Product.removeLabel(req.params.id, req.params.labelId);

    if (result.affectedRows === 0) {
      return errorResponse(res, 404, 'Label assignment not found');
    }

    await logActivity(req.user.id, 'REMOVE_LABEL_FROM_PRODUCT', { 
      productId: parseInt(req.params.id), 
      labelId: parseInt(req.params.labelId) 
    });

    return successResponse(res, 200, null, 'Label removed successfully');
  });
}

export default ProductController;

