const jwt = require('jsonwebtoken');
const { ApiError } = require('./error');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7).trim() : null;
}

function requireAdmin(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) return next(new ApiError(401, 'Authentication required'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'admin') throw new Error('bad role');
    req.admin = payload;
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired token'));
  }
}

function requireUser(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) return next(new ApiError(401, 'Please sign in to continue'));
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'user') throw new Error('bad role');
    req.user = payload;
    next();
  } catch {
    next(new ApiError(401, 'Session expired. Please sign in again.'));
  }
}

function optionalUser(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role === 'user') req.user = payload;
  } catch {
    // Guest submission remains allowed even if a stale user token was sent
  }
  next();
}

module.exports = requireAdmin;
module.exports.requireAdmin = requireAdmin;
module.exports.requireUser = requireUser;
module.exports.optionalUser = optionalUser;
