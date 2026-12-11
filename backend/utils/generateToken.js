const jwt = require('jsonwebtoken');

/**
 * Generates a signed JWT containing user ID and role.
 * @param {string} userId
 * @param {string} role
 * @returns {string}
 */
const generateToken = (userId, role) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }

  return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;
