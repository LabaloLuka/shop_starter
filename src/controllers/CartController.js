import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import crypto from 'crypto';
import { asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';

function generateCartToken() {
  return crypto.randomBytes(32).toString('hex');
}

class CartController {
  static create = asyncHandler(async (req, res) => {
    const { cart_token } = req.body;
    
    let cart;
    if (cart_token) {
      cart = await Cart.findByToken(cart_token);
    }
    
    if (!cart) {
      const token = generateCartToken();
      cart = await Cart.create(token);
    }
    
    return successResponse(res, 200, { cart_token: cart.cart_token });
  });

  static getCart = asyncHandler(async (req, res) => {
    const cart = await Cart.findByToken(req.params.cartToken);
    if (!cart) {
      return errorResponse(res, 404, 'Cart not found');
    }
    
    const items = await Cart.getItems(cart.id);
    const total = items.reduce((sum, item) => sum + (parseFloat(item.unit_price) * item.quantity), 0);
    
    return successResponse(res, 200, {
      cart_token: cart.cart_token,
      items: items.map(item => ({ ...item, unit_price: parseFloat(item.unit_price) })),
      total: parseFloat(total.toFixed(2))
    });
  });

  static addItem = asyncHandler(async (req, res) => {
    const { product_id, quantity = 1 } = req.body;
    
    if (!product_id) {
      return errorResponse(res, 400, 'product_id is required');
    }
    
    const cart = await Cart.getOrCreate(req.params.cartToken);
    
    const product = await Product.findById(product_id, false); // false = only active products
    if (!product) {
      return errorResponse(res, 404, 'Product not found or inactive');
    }
    
    if (product.stock < quantity) {
      return errorResponse(res, 400, 'Insufficient stock');
    }
    
    const cartItems = await Cart.getItems(cart.id);
    const existingItem = cartItems.find(item => item.product_id === product_id);
    
    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (product.stock < newQuantity) {
        return errorResponse(res, 400, 'Insufficient stock');
      }
      await Cart.updateItemQuantity(cart.id, existingItem.id, newQuantity);
    } else {
      await Cart.addItem(cart.id, product_id, quantity, product.price);
    }
    
    return successResponse(res, 200, null, 'Item added to cart');
  });

  static updateItem = asyncHandler(async (req, res) => {
    const { quantity } = req.body;
    
    if (!quantity || quantity < 1) {
      return errorResponse(res, 400, 'Valid quantity is required');
    }
    
    const cart = await Cart.findByToken(req.params.cartToken);
    if (!cart) {
      return errorResponse(res, 404, 'Cart not found');
    }
    
    const items = await Cart.getItems(cart.id);
    const item = items.find(i => i.id === parseInt(req.params.itemId));
    if (!item) {
      return errorResponse(res, 404, 'Cart item not found');
    }
    
    const product = await Product.findById(item.product_id);
    if (product.stock < quantity) {
      return errorResponse(res, 400, 'Insufficient stock');
    }
    
    await Cart.updateItemQuantity(cart.id, item.id, quantity);
    return successResponse(res, 200, null, 'Cart item updated');
  });

  static removeItem = asyncHandler(async (req, res) => {
    const cart = await Cart.findByToken(req.params.cartToken);
    if (!cart) {
      return errorResponse(res, 404, 'Cart not found');
    }
    
    const result = await Cart.removeItem(cart.id, req.params.itemId);
    if (result.affectedRows === 0) {
      return errorResponse(res, 404, 'Cart item not found');
    }
    
    return successResponse(res, 200, null, 'Item removed from cart');
  });
}

export default CartController;

