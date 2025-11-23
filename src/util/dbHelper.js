import db from '../config/database.js';

/**
 * Execute a query and return the first row
 */
export async function queryOne(sql, params = []) {
  const [rows] = await db.query(sql, params);
  return rows[0] || null;
}

/**
 * Execute a query and return all rows
 */
export async function queryAll(sql, params = []) {
  const [rows] = await db.query(sql, params);
  return rows;
}

/**
 * Execute an INSERT/UPDATE/DELETE query and return the result
 */
export async function queryExecute(sql, params = []) {
  const [result] = await db.query(sql, params);
  return result;
}

/**
 * Execute a transaction
 */
export async function transaction(callback) {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

