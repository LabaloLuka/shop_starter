import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class User {
  static async findByEmail(email) {
    return await queryOne('SELECT * FROM users WHERE email = ?', [email]);
  }

  static async findById(id) {
    return await queryOne('SELECT id, email, role, created_at FROM users WHERE id = ?', [id]);
  }

  static async create(email, passwordHash, role = 'admin') {
    const result = await queryExecute(
      'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
      [email, passwordHash, role]
    );
    return await this.findById(result.insertId);
  }

  static async update(id, data) {
    const updates = [];
    const params = [];
    
    if (data.email) { updates.push('email = ?'); params.push(data.email); }
    if (data.password_hash) { updates.push('password_hash = ?'); params.push(data.password_hash); }
    if (data.role) { updates.push('role = ?'); params.push(data.role); }
    
    if (updates.length === 0) return null;
    
    updates.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);
    
    await queryExecute(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);
    return await this.findById(id);
  }

  static async delete(id) {
    return await queryExecute('DELETE FROM users WHERE id = ?', [id]);
  }
}

export default User;

