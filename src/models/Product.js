import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class Product {
  static async findAll(filters = {}) {
    let query = `
      SELECT p.*, 
        c.id as category_id,
        c.name as category_name,
        c.slug as category_slug,
        GROUP_CONCAT(DISTINCT CONCAT(l.id, ':', l.name, ':', COALESCE(l.color, '')) SEPARATOR ',') as labels
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_labels pl ON p.id = pl.product_id
      LEFT JOIN labels l ON pl.label_id = l.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.is_active !== undefined) {
      query += ' AND p.is_active = ?';
      params.push(filters.is_active ? 1 : 0);
    }

    if (filters.category_id) {
      query += ' AND p.category_id = ?';
      params.push(filters.category_id);
    }

    query += ' GROUP BY p.id ORDER BY p.created_at DESC';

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

  static async findById(id, includeInactive = false) {
    let query = `
      SELECT p.*, 
        c.id as category_id,
        c.name as category_name,
        c.slug as category_slug,
        GROUP_CONCAT(DISTINCT CONCAT(l.id, ':', l.name, ':', COALESCE(l.color, '')) SEPARATOR ',') as labels
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN product_labels pl ON p.id = pl.product_id
      LEFT JOIN labels l ON pl.label_id = l.id
      WHERE p.id = ?
    `;
    
    if (!includeInactive) {
      query += ' AND p.is_active = 1';
    }
    
    query += ' GROUP BY p.id';
    
    return await queryOne(query, [id]);
  }

  static async search(query, filters = {}) {
    let sql = `
      SELECT p.*, 
        GROUP_CONCAT(DISTINCT CONCAT(l.id, ':', l.name, ':', COALESCE(l.color, '')) SEPARATOR ',') as labels,
        c.id as category_id,
        c.name as category_name,
        c.slug as category_slug
      FROM products p
      LEFT JOIN product_labels pl ON p.id = pl.product_id
      LEFT JOIN labels l ON pl.label_id = l.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1
    `;
    const params = [];

    if (query) {
      sql += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      const searchTerm = `%${query}%`;
      params.push(searchTerm, searchTerm);
    }

    if (filters.category) {
      sql += ' AND c.slug = ?';
      params.push(filters.category);
    }

    if (filters.label) {
      sql += ` AND EXISTS (
        SELECT 1 FROM product_labels pl2
        JOIN labels l2 ON pl2.label_id = l2.id
        WHERE pl2.product_id = p.id AND l2.name = ?
      )`;
      params.push(filters.label);
    }

    sql += ' GROUP BY p.id ORDER BY p.created_at DESC';

    return await queryAll(sql, params);
  }

  static async create(data) {
    const result = await queryExecute(`
      INSERT INTO products (name, description, price, stock, image_url, is_active, category_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      data.name,
      data.description || null,
      data.price,
      data.stock !== undefined ? data.stock : 0,
      data.image_url || null,
      data.is_active !== undefined ? (data.is_active ? 1 : 0) : 1,
      data.category_id || null
    ]);
    return await this.findById(result.insertId, true);
  }

  static async update(id, data) {
    const updates = [];
    const params = [];
    
    if (data.name !== undefined) { updates.push('name = ?'); params.push(data.name); }
    if (data.description !== undefined) { updates.push('description = ?'); params.push(data.description); }
    if (data.price !== undefined) { updates.push('price = ?'); params.push(data.price); }
    if (data.stock !== undefined) { updates.push('stock = ?'); params.push(data.stock); }
    if (data.image_url !== undefined) { updates.push('image_url = ?'); params.push(data.image_url); }
    if (data.is_active !== undefined) { updates.push('is_active = ?'); params.push(data.is_active ? 1 : 0); }
    if (data.category_id !== undefined) { updates.push('category_id = ?'); params.push(data.category_id || null); }
    
    if (updates.length === 0) return await this.findById(id, true);
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await queryExecute(`UPDATE products SET ${updates.join(', ')} WHERE id = ?`, params);
    return await this.findById(id, true);
  }

  static async delete(id) {
    return await queryExecute('UPDATE products SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
  }

  static async assignLabel(productId, labelId) {
    return await queryExecute(`
      INSERT INTO product_labels (product_id, label_id)
      VALUES (?, ?)
    `, [productId, labelId]);
  }

  static async removeLabel(productId, labelId) {
    return await queryExecute(`
      DELETE FROM product_labels 
      WHERE product_id = ? AND label_id = ?
    `, [productId, labelId]);
  }

  static async reduceStock(productId, quantity) {
    return await queryExecute(`
      UPDATE products 
      SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [quantity, productId]);
  }
}

export default Product;

