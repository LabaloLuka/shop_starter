import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class Category {
  static async findAll() {
    return await queryAll(`
      SELECT c.*, 
        (SELECT COUNT(*) FROM categories WHERE parent_id = c.id) as children_count,
        (SELECT COUNT(*) FROM products WHERE category_id = c.id) as products_count
      FROM categories c
      ORDER BY c.name
    `);
  }

  static async findById(id) {
    return await queryOne('SELECT * FROM categories WHERE id = ?', [id]);
  }

  static async findBySlug(slug) {
    return await queryOne('SELECT * FROM categories WHERE slug = ?', [slug]);
  }

  static async create(data) {
    const result = await queryExecute(`
      INSERT INTO categories (name, slug, parent_id)
      VALUES (?, ?, ?)
    `, [data.name, data.slug, data.parent_id || null]);
    return await this.findById(result.insertId);
  }

  static async update(id, data) {
    const updates = [];
    const params = [];
    
    if (data.name !== undefined) { updates.push('name = ?'); params.push(data.name); }
    if (data.slug !== undefined) { updates.push('slug = ?'); params.push(data.slug); }
    if (data.parent_id !== undefined) { updates.push('parent_id = ?'); params.push(data.parent_id || null); }
    
    if (updates.length === 0) return await this.findById(id);
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await queryExecute(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`, params);
    return await this.findById(id);
  }

  static async delete(id) {
    return await queryExecute('DELETE FROM categories WHERE id = ?', [id]);
  }

  static async hasChildren(id) {
    const result = await queryOne('SELECT COUNT(*) as count FROM categories WHERE parent_id = ?', [id]);
    return result.count > 0;
  }

  static async hasProducts(id) {
    const result = await queryOne('SELECT COUNT(*) as count FROM products WHERE category_id = ?', [id]);
    return result.count > 0;
  }
}

export default Category;

