const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Verifies the Bearer JWT in the Authorization header and attaches
 * the authenticated user document to req.user.
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Unauthorized: No authentication token provided.', 401);
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new AppError('Unauthorized: Invalid authentication header format.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Unauthorized: Authentication token has expired.', 401);
    }
    throw new AppError('Unauthorized: Invalid authentication token.', 401);
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    throw new AppError('Unauthorized: User belonging to this token no longer exists.', 401);
  }

  req.user = user;
  next();
});

/**
 * Restricts route access to users whose role is included in allowedRoles.
 * @param  {...string} allowedRoles
 */
const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError('Unauthorized: Authentication required.', 401));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      new AppError(
        `Forbidden: Role '${req.user.role}' is not authorized to access this resource.`,
        403
      )
    );
  }

  return next();
};

module.exports = {
  protect,
  authorizeRoles,
};
