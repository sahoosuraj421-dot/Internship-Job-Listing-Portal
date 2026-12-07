const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Application = require('../models/Application');
const { ApiError, asyncHandler } = require('../middleware/error');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s-]{7,15}$/;

function signUserToken(user) {
  return jwt.sign(
    { role: 'user', sub: user._id.toString(), email: user.email, fullName: user.fullName },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' },
  );
}

function sanitizeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone || '',
    createdAt: user.createdAt,
  };
}

exports.register = asyncHandler(async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  const errors = [];
  if (fullName.length < 2) errors.push('Full name must be at least 2 characters');
  if (!EMAIL.test(email)) errors.push('A valid email is required');
  if (phone && !PHONE.test(phone)) errors.push('Phone number must contain 7-15 digits');
  if (password.length < 6) errors.push('Password must be at least 6 characters');
  if (errors.length) throw new ApiError(400, errors.join('; '));

  const existing = await User.findOne({ email }).lean();
  if (existing) throw new ApiError(409, 'An account with this email already exists.');

  const user = await User.create({
    fullName,
    email,
    phone,
    passwordHash: User.hashPassword(password),
  });

  const token = signUserToken(user);
  res.status(201).json({ success: true, token, user: sanitizeUser(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!EMAIL.test(email) || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.verifyPassword(password)) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signUserToken(user);
  res.json({ success: true, token, user: sanitizeUser(user) });
});

exports.me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.sub).lean();
  if (!user) throw new ApiError(404, 'User account not found');
  res.json({ success: true, data: sanitizeUser(user) });
});

exports.myApplications = asyncHandler(async (req, res) => {
  const data = await Application.find({
    $or: [{ userId: req.user.sub }, { 'applicant.email': req.user.email }],
  })
    .populate('opportunityId', 'title companyName domain location experience status')
    .sort({ appliedAt: -1 })
    .lean();

  res.json({ success: true, data });
});
