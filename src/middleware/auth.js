const jwt = require('jsonwebtoken');
const config = require('../config/env');
const AppError = require('../utils/app-error');

module.exports = function auth(req, _res, next) {
  const [scheme, token] = String(req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return next(new AppError(401, 'Authentication required.'));
  try {
    req.user = jwt.verify(token, config.jwtSecret);
    return next();
  } catch (_error) {
    return next(new AppError(401, 'Session expired or invalid.'));
  }
};
