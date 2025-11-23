import { queryOne, queryAll, queryExecute, transaction } from '../util/dbHelper.js';

class Order {
  static async findAll(filters = {}) {
    let query = 'SELECT * FROM orders WHERE 1=1';
    const params = [];

    if (filters.status) {
      query += ' AND status = ?';
      params.push(filters.status);
    }

    query += ' ORDER BY created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
      if (filters.offset) {
        query += ' OFFSET ?';
        params.push(filters.offset);
      }
    }

    return await queryAll(query, params);
  }

  static async findById(id) {
    return await queryOne('SELECT * FROM orders WHERE id = ?', [id]);
  }

  static async findByEmailAndId(id, email) {
    return await queryOne('SELECT * FROM orders WHERE id = ? AND customer_email = ?', [id, email]);
  }

  static async getItems(orderId) {
    return await queryAll(`
      SELECT oi.*, p.name, p.image_url
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [orderId]);
  }

  static async create(data, cartItems) {
    return await transaction(async (connection) => {
      // Create order
      const [orderResult] = await connection.query(`
        INSERT INTO orders (customer_name, customer_email, customer_phone, shipping_address, total_price, status)
        VALUES (?, ?, ?, ?, ?, 'pending')
      `, [
        data.customer_name,
        data.customer_email,
        data.customer_phone || null,
        data.shipping_address,
        data.total_price
      ]);

      const orderId = orderResult.insertId;

      // Create order items and reduce stock
      for (const item of cartItems) {
        await connection.query(`
          INSERT INTO order_items (order_id, product_id, quantity, unit_price)
          VALUES (?, ?, ?, ?)
        `, [orderId, item.product_id, item.quantity, item.unit_price]);

        // Reduce stock
        await connection.query(`
          UPDATE products 
          SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [item.quantity, item.product_id]);
      }

      return orderId;
    });
  }

  static async updateStatus(id, status) {
    await queryExecute(`
      UPDATE orders 
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [status, id]);
    return await this.findById(id);
  }
}

export default Order;

