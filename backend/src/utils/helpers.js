const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const makeDedupeKey = ({ name, role, city }) =>
  [name, role, city]
    .map((value) => value.trim().toLowerCase().replace(/\s+/g, ' '))
    .join('|');

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { httpError, escapeRegex, makeDedupeKey, isValidEmail, asyncHandler };
