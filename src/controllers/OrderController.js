import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import { asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';
import { logActivity } from '../util/activityLog.js';
import { queryOne } from '../util/dbHelper.js';

class OrderController {
  // Public: Create order (checkout)
  static create = asyncHandler(async (req, res) => {
    const { cart_token, customer_name, customer_email, customer_phone, shipping_address } = req.body;
    
    if (!cart_token || !customer_name || !customer_email || !shipping_address) {
      return errorResponse(res, 400, 'cart_token, customer_name, customer_email, and shipping_address are required');
    }
    
    const cart = await Cart.findByToken(cart_token);
    if (!cart) {
      return errorResponse(res, 404, 'Cart not found');
    }
    
    const cartItems = await Cart.getItems(cart.id);
    if (cartItems.length === 0) {
      return errorResponse(res, 400, 'Cart is empty');
    }
    
    // Validate stock and calculate total
    let total = 0;
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        return errorResponse(res, 400, `Insufficient stock for product: ${item.name}`);
      }
      total += parseFloat(item.unit_price) * item.quantity;
    }
    
    const orderId = await Order.create(
      { customer_name, customer_email, customer_phone, shipping_address, total_price: total },
      cartItems
    );
    
    await Cart.delete(cart.id);
    
    const order = await Order.findById(orderId);
    const orderItems = await Order.getItems(orderId);
    
    return successResponse(res, 201, {
      ...order,
      total_price: parseFloat(order.total_price),
      items: orderItems.map(item => ({ ...item, unit_price: parseFloat(item.unit_price) }))
    }, 'Order created successfully');
  });

  // Public: Get order status
  static getOrder = asyncHandler(async (req, res) => {
    const { email } = req.query;
    
    if (!email) {
      return errorResponse(res, 400, 'Email is required');
    }
    
    const order = await Order.findByEmailAndId(req.params.orderId, email);
    if (!order) {
      return errorResponse(res, 404, 'Order not found');
    }
    
    const items = await Order.getItems(order.id);
    
    return successResponse(res, 200, {
      ...order,
      total_price: parseFloat(order.total_price),
      items: items.map(item => ({ ...item, unit_price: parseFloat(item.unit_price) }))
    });
  });

  // Admin: Get all orders
  static getAll = asyncHandler(async (req, res) => {
    const { status, page = 1, limit = 20 } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const orders = await Order.findAll({ status, limit: parseInt(limit), offset });
    
    const countResult = await queryOne(
      status 
        ? 'SELECT COUNT(*) as total FROM orders WHERE status = ?'
        : 'SELECT COUNT(*) as total FROM orders',
      status ? [status] : []
    );
    const total = countResult?.total || 0;
    
    return successResponse(res, 200, {
      orders: orders.map(order => ({ ...order, total_price: parseFloat(order.total_price) })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  });

  // Admin: Get single order
  static getById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return errorResponse(res, 404, 'Order not found');
    }
    
    const items = await Order.getItems(order.id);
    
    return successResponse(res, 200, {
      ...order,
      total_price: parseFloat(order.total_price),
      items: items.map(item => ({ ...item, unit_price: parseFloat(item.unit_price) }))
    });
  });

  // Admin: Update order status
  static updateStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    
    const validStatuses = ['pending', 'paid', 'shipped', 'cancelled', 'delivered'];
    if (!status || !validStatuses.includes(status)) {
      return errorResponse(res, 400, `Status must be one of: ${validStatuses.join(', ')}`);
    }
    
    const order = await Order.findById(req.params.id);
    if (!order) {
      return errorResponse(res, 404, 'Order not found');
    }
    
    const oldStatus = order.status;
    const updatedOrder = await Order.updateStatus(req.params.id, status);
    
    await logActivity(req.user.id, 'UPDATE_ORDER_STATUS', {
      orderId: order.id,
      oldStatus,
      newStatus: status
    });
    
    return successResponse(res, 200, {
      ...updatedOrder,
      total_price: parseFloat(updatedOrder.total_price)
    }, 'Order status updated successfully');
  });
}

export default OrderController;

