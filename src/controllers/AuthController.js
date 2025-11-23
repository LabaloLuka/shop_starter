import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../util/errorHandler.js';
import { successResponse, errorResponse } from '../util/response.js';
import appConfig from '../config/app.js';

class AuthController {
  static login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 400, 'Email and password are required');
    }

    const user = await User.findByEmail(email);
    if (!user) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return errorResponse(res, 401, 'Invalid credentials');
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      appConfig.jwtSecret,
      { expiresIn: appConfig.jwtExpiresIn }
    );

    return successResponse(res, 200, {
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    });
  });
}

export default AuthController;

