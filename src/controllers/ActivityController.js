import ActivityLog from '../models/ActivityLog.js';
import { asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';

class ActivityController {
  static getAll = asyncHandler(async (req, res) => {
    const { admin_id, action, start_date, end_date, page = 1, limit = 50 } = req.query;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const logs = await ActivityLog.findAll({
      admin_id,
      action,
      start_date,
      end_date,
      limit: parseInt(limit),
      offset
    });
    
    const total = await ActivityLog.getCount({ admin_id, action, start_date, end_date });
    
    return successResponse(res, 200, {
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  });

  static getById = asyncHandler(async (req, res) => {
    const log = await ActivityLog.findById(req.params.id);
    if (!log) {
      return errorResponse(res, 404, 'Activity log not found');
    }
    return successResponse(res, 200, log);
  });
}

export default ActivityController;

