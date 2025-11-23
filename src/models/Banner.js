import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class Banner {
  static async findAll(activeOnly = false) {
    let query = 'SELECT * FROM banners';
    if (activeOnly) {
      query += ' WHERE is_active = 1';
    }
    query += ' ORDER BY position, created_at DESC';
    return await queryAll(query);
  }

  static async findById(id) {
    return await queryOne('SELECT * FROM banners WHERE id = ?', [id]);
  }

  static async create(data) {
    const result = await queryExecute(`
      INSERT INTO banners (title, image_url, link_url, position, is_active)
      VALUES (?, ?, ?, ?, ?)
    `, [
      data.title,
      data.image_url,
      data.link_url || null,
      data.position,
      data.is_active !== undefined ? (data.is_active ? 1 : 0) : 1
    ]);
    return await this.findById(result.insertId);
  }

  static async update(id, data) {
    const updates = [];
    const params = [];
    
    if (data.title !== undefined) { updates.push('title = ?'); params.push(data.title); }
    if (data.image_url !== undefined) { updates.push('image_url = ?'); params.push(data.image_url); }
    if (data.link_url !== undefined) { updates.push('link_url = ?'); params.push(data.link_url); }
    if (data.position !== undefined) { updates.push('position = ?'); params.push(data.position); }
    if (data.is_active !== undefined) { updates.push('is_active = ?'); params.push(data.is_active ? 1 : 0); }
    
    if (updates.length === 0) return await this.findById(id);
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await queryExecute(`UPDATE banners SET ${updates.join(', ')} WHERE id = ?`, params);
    return await this.findById(id);
  }

  static async delete(id) {
    return await queryExecute('DELETE FROM banners WHERE id = ?', [id]);
  }
}

export default Banner;

