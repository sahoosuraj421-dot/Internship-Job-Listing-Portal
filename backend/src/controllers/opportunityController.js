const Opportunity = require('../models/Opportunity');
const { ApiError, asyncHandler } = require('../middleware/error');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.list = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  const domain = typeof req.query.domain === 'string' ? req.query.domain.trim() : '';
  const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';
  const experience = typeof req.query.experience === 'string' ? req.query.experience.trim() : '';

  const base = { status: 'ACTIVE' };
  if (domain) base.domain = domain;
  if (location) base.location = location;
  if (experience) base.experience = experience;

  const run = async (filter) => {
    const [data, total] = await Promise.all([
      Opportunity.find(filter).select('-description').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Opportunity.countDocuments(filter),
    ]);
    return { data, total };
  };

  let result;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    result = await run({
      ...base,
      $or: [{ title: rx }, { companyName: rx }, { description: rx }, { domain: rx }, { location: rx }],
    });
  } else {
    result = await run(base);
  }

  const domains = await Opportunity.distinct('domain', { status: 'ACTIVE' });

  res.json({
    success: true,
    data: result.data,
    facets: { domains: domains.filter(Boolean).sort() },
    pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) || 1 },
  });
});

exports.getOne = asyncHandler(async (req, res) => {
  const doc = await Opportunity.findOneAndUpdate(
    { _id: req.params.id, status: 'ACTIVE' },
    { $inc: { 'metrics.viewsCount': 1 } },
    { new: true },
  ).lean();
  if (!doc) throw new ApiError(404, 'Opportunity not found');
  res.json({ success: true, data: doc });
});
