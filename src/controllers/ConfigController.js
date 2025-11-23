import Banner from '../models/Banner.js';
import Setting from '../models/Setting.js';
import { asyncHandler } from '../util/errorHandler.js';
import { successResponse } from '../util/response.js';

class ConfigController {
  static getConfig = asyncHandler(async (req, res) => {
    const banners = await Banner.findAll(true); // active only
    const settings = await Setting.findAll();
    const formattedSettings = Setting.formatSettings(settings);
    
    return successResponse(res, 200, {
      banners,
      settings: formattedSettings
    });
  });
}

export default ConfigController;

