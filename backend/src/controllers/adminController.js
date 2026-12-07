const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const { ApiError, asyncHandler } = require('../middleware/error');
const { queueStatusUpdateEmail } = require('../services/emailService');

const safeEqual = (a = '', b = '') => {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

const FIELDS = ['title', 'companyName', 'domain', 'location', 'experience', 'description', 'applicationLink', 'status'];
const pick = (body) => Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

exports.login = asyncHandler(async (req, res) => {
  const { username, password } = req.body || {};
  if (!safeEqual(username, process.env.ADMIN_USERNAME) || !safeEqual(password, process.env.ADMIN_PASSWORD)) {
    throw new ApiError(401, 'Invalid credentials');
  }
  const token = jwt.sign(
    { role: 'admin', sub: username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' },
  );
  res.json({ success: true, token });
});

exports.listOpportunities = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Opportunity.find().sort({ createdAt: -1 }).lean() });
});

exports.createOpportunity = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await Opportunity.create(pick(req.body)) });
});

exports.updateOpportunity = asyncHandler(async (req, res) => {
  const doc = await Opportunity.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!doc) throw new ApiError(404, 'Opportunity not found');
  res.json({ success: true, data: doc });
});

exports.deleteOpportunity = asyncHandler(async (req, res) => {
  const doc = await Opportunity.findByIdAndDelete(req.params.id);
  if (!doc) throw new ApiError(404, 'Opportunity not found');
  await Application.deleteMany({ opportunityId: doc._id });
  res.json({ success: true, message: 'Opportunity deleted' });
});

exports.listApplications = asyncHandler(async (req, res) => {
  const data = await Application.find()
    .populate('opportunityId', 'title companyName domain')
    .sort({ appliedAt: -1 })
    .lean();
  res.json({ success: true, data });
});

exports.updateApplicationStatus = asyncHandler(async (req, res) => {
  const nextStatus = req.body?.status;
  const existing = await Application.findById(req.params.id).lean();
  if (!existing) throw new ApiError(404, 'Application not found');

  const doc = await Application.findByIdAndUpdate(
    req.params.id,
    { status: nextStatus },
    { new: true, runValidators: true },
  ).populate('opportunityId', 'title companyName');

  if (existing.status !== doc.status && doc.opportunityId) {
    queueStatusUpdateEmail({ application: doc, opportunity: doc.opportunityId });
  }

  res.json({ success: true, data: doc });
});
