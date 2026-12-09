import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

export const ADMIN_COOKIE_NAME = 'wimpb_admin_token';

export function requireAdmin(req, res, next) {
  try {
    const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME];
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Admin authentication required.',
        },
      });
    }

    const decoded = jwt.verify(token, config.jwtSecret);

    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Access restricted to admin role.',
        },
      });
    }

    req.admin = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: 'admin',
    };

    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Session expired or invalid. Please log in again.',
      },
    });
  }
}
