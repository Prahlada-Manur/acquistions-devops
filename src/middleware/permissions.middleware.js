import logger from '#config/logger.js';
import { generateToken } from '#utils/auth.js';
import { cookies } from '#utils/cookies.js';

export const verifyPermission = async (req, res, next) => {
  const token = cookies.get(req, 'token');
  if (!token) {
    logger.error('Failed to authenticate the user');
    return res.status(401).json({
      error: 'Authentication Required',
    });
  }
  try {
    const payload = generateToken().verify(token);
    if (payload.role !== 'admin') {
      logger.error('Admin access is required to perform this action');
      return res
        .status(403)
        .json({ error: 'You require admin access please contact your admin' });
    }
    return next();
  } catch (error) {
    return res.status(401).json({
      error: 'Invalid or expired token',
    });
  }
};
