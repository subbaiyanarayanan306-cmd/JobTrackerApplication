const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { httpError, isValidEmail, asyncHandler } = require('../utils/helpers');

const signToken = (user) =>
  jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const toPublicUser = (user) => ({ id: user._id, name: user.name, email: user.email });

exports.signup = asyncHandler(async (req, res) => {
  const name = String(req.body.name ?? '').trim();
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');

  if (!name || !email || !password) {
    throw httpError(400, 'Name, email and password are required.');
  }
  if (!isValidEmail(email)) {
    throw httpError(400, 'Please enter a valid email address.');
  }
  if (password.length < 6) {
    throw httpError(400, 'Password must be at least 6 characters.');
  }

  const exists = await User.exists({ email });
  if (exists) {
    throw httpError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });

  res.status(201).json({ token: signToken(user), user: toPublicUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const email = String(req.body.email ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');

  if (!email || !password) {
    throw httpError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) {
    throw httpError(401, 'Invalid email or password.');
  }

  res.json({ token: signToken(user), user: toPublicUser(user) });
});
