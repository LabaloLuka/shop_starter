import Label from '../models/Label.js';
import { asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';
import { logActivity } from '../util/activityLog.js';

class LabelController {
  static getAll = asyncHandler(async (req, res) => {
    const labels = await Label.findAll();
    return successResponse(res, 200, labels);
  });

  static getById = asyncHandler(async (req, res) => {
    const label = await Label.findById(req.params.id);
    if (!label) {
      return errorResponse(res, 404, 'Label not found');
    }
    return successResponse(res, 200, label);
  });

  static create = asyncHandler(async (req, res) => {
    const { name, color } = req.body;

    if (!name) {
      return errorResponse(res, 400, 'Name is required');
    }

    const label = await Label.create({ name, color });
    await logActivity(req.user.id, 'CREATE_LABEL', { labelId: label.id, name: label.name });
    return successResponse(res, 201, label, 'Label created successfully');
  });

  static update = asyncHandler(async (req, res) => {
    const existing = await Label.findById(req.params.id);
    if (!existing) {
      return errorResponse(res, 404, 'Label not found');
    }

    const label = await Label.update(req.params.id, req.body);
    await logActivity(req.user.id, 'UPDATE_LABEL', { labelId: label.id, name: label.name });
    return successResponse(res, 200, label, 'Label updated successfully');
  });

  static delete = asyncHandler(async (req, res) => {
    const label = await Label.findById(req.params.id);
    if (!label) {
      return errorResponse(res, 404, 'Label not found');
    }

    await Label.delete(req.params.id);
    await logActivity(req.user.id, 'DELETE_LABEL', { labelId: label.id, name: label.name });
    return successResponse(res, 200, null, 'Label deleted successfully');
  });
}

export default LabelController;

