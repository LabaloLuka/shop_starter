import { queryExecute } from './dbHelper.js';

/**
 * Log an admin action to the activity log
 * @param {number} adminId - The ID of the admin user performing the action
 * @param {string} action - The action type (e.g., "CREATE_PRODUCT", "UPDATE_ORDER_STATUS")
 * @param {object} details - Additional details about the action (will be JSON stringified)
 */
export async function logActivity(adminId, action, details = {}) {
  try {
    await queryExecute(`
      INSERT INTO activity_logs (admin_id, action, details)
      VALUES (?, ?, ?)
    `, [adminId, action, JSON.stringify(details)]);
  } catch (error) {
    console.error('Error logging activity:', error);
    // Don't throw - activity logging should not break the main flow
  }
}

