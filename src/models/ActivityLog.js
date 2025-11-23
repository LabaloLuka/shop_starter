import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class ActivityLog {
  static async findAll(filters = {}) {
    let query = `
      SELECT al.*, u.email as admin_email
      FROM activity_logs al
      JOIN users u ON al.admin_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (filters.admin_id) {
      query += ' AND al.admin_id = ?';
      params.push(filters.admin_id);
    }

    if (filters.action) {
      query += ' AND al.action = ?';
      params.push(filters.action);
    }

    if (filters.start_date) {
      query += ' AND al.created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      query += ' AND al.created_at <= ?';
      params.push(filters.end_date);
    }

    query += ' ORDER BY al.created_at DESC';

    if (filters.limit) {
      query += ' LIMIT ?';
      params.push(filters.limit);
      if (filters.offset) {
        query += ' OFFSET ?';
        params.push(filters.offset);
      }
    }

    const logs = await queryAll(query, params);
    return logs.map(log => ({
      ...log,
      details: log.details ? JSON.parse(log.details) : null
    }));
  }

  static async findById(id) {
    const log = await queryOne(`
      SELECT al.*, u.email as admin_email
      FROM activity_logs al
      JOIN users u ON al.admin_id = u.id
      WHERE al.id = ?
    `, [id]);

    if (log) {
      log.details = log.details ? JSON.parse(log.details) : null;
    }

    return log;
  }

  static async getCount(filters = {}) {
    let query = `
      SELECT COUNT(*) as total
      FROM activity_logs al
      WHERE 1=1
    `;
    const params = [];

    if (filters.admin_id) {
      query += ' AND al.admin_id = ?';
      params.push(filters.admin_id);
    }

    if (filters.action) {
      query += ' AND al.action = ?';
      params.push(filters.action);
    }

    if (filters.start_date) {
      query += ' AND al.created_at >= ?';
      params.push(filters.start_date);
    }

    if (filters.end_date) {
      query += ' AND al.created_at <= ?';
      params.push(filters.end_date);
    }

    const result = await queryOne(query, params);
    return result?.total || 0;
  }
}

export default ActivityLog;

