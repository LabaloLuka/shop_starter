import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class Label {
  static async findAll() {
    return await queryAll('SELECT * FROM labels ORDER BY name');
  }

  static async findById(id) {
    return await queryOne('SELECT * FROM labels WHERE id = ?', [id]);
  }

  static async create(data) {
    const result = await queryExecute(`
      INSERT INTO labels (name, color)
      VALUES (?, ?)
    `, [data.name, data.color || null]);
    return await this.findById(result.insertId);
  }

  static async update(id, data) {
    const updates = [];
    const params = [];
    
    if (data.name !== undefined) { updates.push('name = ?'); params.push(data.name); }
    if (data.color !== undefined) { updates.push('color = ?'); params.push(data.color); }
    
    if (updates.length === 0) return await this.findById(id);
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await queryExecute(`UPDATE labels SET ${updates.join(', ')} WHERE id = ?`, params);
    return await this.findById(id);
  }

  static async delete(id) {
    return await queryExecute('DELETE FROM labels WHERE id = ?', [id]);
  }
}

export default Label;

