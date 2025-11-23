import Banner from '../models/Banner.js';
import { asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';
import { logActivity } from '../util/activityLog.js';

class BannerController {
  static getAll = asyncHandler(async (req, res) => {
    const banners = await Banner.findAll();
    return successResponse(res, 200, banners);
  });

  static getById = asyncHandler(async (req, res) => {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return errorResponse(res, 404, 'Banner not found');
    }
    return successResponse(res, 200, banner);
  });

  static create = asyncHandler(async (req, res) => {
    const { title, image_url, link_url, position, is_active } = req.body;

    if (!title || !image_url || !position) {
      return errorResponse(res, 400, 'Title, image_url, and position are required');
    }

    const banner = await Banner.create({ title, image_url, link_url, position, is_active });
    await logActivity(req.user.id, 'CREATE_BANNER', { bannerId: banner.id, title: banner.title });
    return successResponse(res, 201, banner, 'Banner created successfully');
  });

  static update = asyncHandler(async (req, res) => {
    const existing = await Banner.findById(req.params.id);
    if (!existing) {
      return errorResponse(res, 404, 'Banner not found');
    }

    const banner = await Banner.update(req.params.id, req.body);
    await logActivity(req.user.id, 'UPDATE_BANNER', { bannerId: banner.id, title: banner.title });
    return successResponse(res, 200, banner, 'Banner updated successfully');
  });

  static delete = asyncHandler(async (req, res) => {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return errorResponse(res, 404, 'Banner not found');
    }

    await Banner.delete(req.params.id);
    await logActivity(req.user.id, 'DELETE_BANNER', { bannerId: banner.id, title: banner.title });
    return successResponse(res, 200, null, 'Banner deleted successfully');
  });
}

export default BannerController;

