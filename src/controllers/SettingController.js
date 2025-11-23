import Setting from '../models/Setting.js';
import { asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';
import { logActivity } from '../util/activityLog.js';

class SettingController {
  static getAll = asyncHandler(async (req, res) => {
    const settings = await Setting.findAll();
    const formattedSettings = Setting.formatSettings(settings);
    return successResponse(res, 200, formattedSettings);
  });

  static getByKey = asyncHandler(async (req, res) => {
    const setting = await Setting.findByKey(req.params.key);
    if (!setting) {
      return errorResponse(res, 404, 'Setting not found');
    }
    
    try {
      const value = JSON.parse(setting.value);
      return successResponse(res, 200, { key: setting.key, value });
    } catch {
      return successResponse(res, 200, { key: setting.key, value: setting.value });
    }
  });

  static createOrUpdate = asyncHandler(async (req, res) => {
    const { value } = req.body;
    
    if (value === undefined) {
      return errorResponse(res, 400, 'Value is required');
    }
    
    const existing = await Setting.findByKey(req.params.key);
    const setting = await Setting.createOrUpdate(req.params.key, value);
    
    if (existing) {
      await logActivity(req.user.id, 'UPDATE_SETTING', { key: req.params.key });
    } else {
      await logActivity(req.user.id, 'CREATE_SETTING', { key: req.params.key });
    }
    
    try {
      const parsedValue = JSON.parse(setting.value);
      return successResponse(res, 200, { key: setting.key, value: parsedValue }, 'Setting updated successfully');
    } catch {
      return successResponse(res, 200, { key: setting.key, value: setting.value }, 'Setting updated successfully');
    }
  });

  static delete = asyncHandler(async (req, res) => {
    const setting = await Setting.findByKey(req.params.key);
    if (!setting) {
      return errorResponse(res, 404, 'Setting not found');
    }

    await Setting.delete(req.params.key);
    await logActivity(req.user.id, 'DELETE_SETTING', { key: req.params.key });
    return successResponse(res, 200, null, 'Setting deleted successfully');
  });
}

export default SettingController;

