import { queryOne, queryAll, queryExecute } from '../util/dbHelper.js';

class Setting {
  static async findAll() {
    return await queryAll('SELECT * FROM shop_settings ORDER BY `key`');
  }

  static async findByKey(key) {
    return await queryOne('SELECT * FROM shop_settings WHERE `key` = ?', [key]);
  }

  static async createOrUpdate(key, value) {
    const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value);
    const existing = await this.findByKey(key);

    if (existing) {
      await queryExecute(`
        UPDATE shop_settings 
        SET value = ?, updated_at = CURRENT_TIMESTAMP
        WHERE \`key\` = ?
      `, [stringValue, key]);
    } else {
      await queryExecute(`
        INSERT INTO shop_settings (\`key\`, value)
        VALUES (?, ?)
      `, [key, stringValue]);
    }

    return await this.findByKey(key);
  }

  static async delete(key) {
    return await queryExecute('DELETE FROM shop_settings WHERE `key` = ?', [key]);
  }

  static formatSettings(settings) {
    return settings.reduce((acc, setting) => {
      try {
        acc[setting.key] = JSON.parse(setting.value);
      } catch {
        acc[setting.key] = setting.value;
      }
      return acc;
    }, {});
  }
}

export default Setting;

