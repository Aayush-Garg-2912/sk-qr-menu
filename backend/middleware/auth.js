import jwt from 'jsonwebtoken';
import Shop from '../models/Shop.js';

export const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.shop = await Shop.findById(decoded.id).select('-password');

      if (!req.shop) {
        return res.status(401).json({
          status: 'fail',
          message: 'Not authorized, shop admin not found',
        });
      }

      next();
    } catch (error) {
      console.error('Auth middleware verification error:', error.message);
      return res.status(401).json({
        status: 'fail',
        message: 'Not authorized, token verification failed',
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      status: 'fail',
      message: 'Not authorized, no token provided',
    });
  }
};
