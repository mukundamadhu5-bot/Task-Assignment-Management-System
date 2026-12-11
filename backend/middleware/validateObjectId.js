const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

/**
 * Middleware factory verifying that a route parameter is a valid MongoDB ObjectId.
 * @param {string} paramName
 */
const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const value = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return next(new AppError(`Invalid MongoDB ObjectId for '${paramName}'.`, 400));
  }
  return next();
};

module.exports = validateObjectId;
