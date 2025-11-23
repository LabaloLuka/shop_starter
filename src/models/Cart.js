import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class Cart {
  static async findByToken(token) {
    return await queryOne('SELECT * FROM carts WHERE cart_token = ?', [token]);
  }

  static async create(token) {
    const result = await queryExecute('INSERT INTO carts (cart_token) VALUES (?)', [token]);
    return await queryOne('SELECT * FROM carts WHERE id = ?', [result.insertId]);
  }

  static async getOrCreate(token) {
    let cart = await this.findByToken(token);
    if (!cart) {
      cart = await this.create(token);
    }
    return cart;
  }

  static async getItems(cartId) {
    return await queryAll(`
      SELECT ci.*, p.name, p.image_url, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.cart_id = ?
    `, [cartId]);
  }

  static async addItem(cartId, productId, quantity, unitPrice) {
    // Check if item already exists
    const existing = await queryOne(
      'SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?',
      [cartId, productId]
    );

    if (existing) {
      // Update quantity
      await queryExecute(`
        UPDATE cart_items 
        SET quantity = quantity + ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [quantity, existing.id]);
    } else {
      // Add new item
      await queryExecute(`
        INSERT INTO cart_items (cart_id, product_id, quantity, unit_price)
        VALUES (?, ?, ?, ?)
      `, [cartId, productId, quantity, unitPrice]);
    }

    await this.updateTimestamp(cartId);
  }

  static async updateItemQuantity(cartId, itemId, quantity) {
    await queryExecute(`
      UPDATE cart_items 
      SET quantity = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND cart_id = ?
    `, [quantity, itemId, cartId]);
    await this.updateTimestamp(cartId);
  }

  static async removeItem(cartId, itemId) {
    const result = await queryExecute(
      'DELETE FROM cart_items WHERE id = ? AND cart_id = ?',
      [itemId, cartId]
    );
    await this.updateTimestamp(cartId);
    return result;
  }

  static async updateTimestamp(cartId) {
    await queryExecute('UPDATE carts SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', [cartId]);
  }

  static async delete(cartId) {
    return await queryExecute('DELETE FROM carts WHERE id = ?', [cartId]);
  }
}

export default Cart;

