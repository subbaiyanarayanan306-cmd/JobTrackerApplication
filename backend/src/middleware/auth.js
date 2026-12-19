const jwt = require('jsonwebtoken');
const { httpError } = require('../utils/helpers');

const requireAuth = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(httpError(401, 'Please sign in to continue.'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id };
    next();
  } catch {
    next(httpError(401, 'Your session has expired. Please sign in again.'));
  }
};

module.exports = { requireAuth };
