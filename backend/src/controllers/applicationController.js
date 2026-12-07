const mongoose = require('mongoose');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const { ApiError, asyncHandler } = require('../middleware/error');
const { queueApplicationEmail } = require('../services/emailService');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s-]{7,15}$/;
const UPLOADED_RESUME = /^\/api\/v1\/uploads\/resumes\/[a-zA-Z0-9._-]+$/;
const isUrl = (v) => {
  try {
    return ['http:', 'https:'].includes(new URL(v).protocol);
  } catch {
    return false;
  }
};
const isValidResumeLink = (v) => isUrl(v) || UPLOADED_RESUME.test(v);

exports.create = asyncHandler(async (req, res) => {
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body) ? req.body : {};
  const { opportunityId, applicant = {}, resumeLink, resumeOriginalName } = body;
  const applicantData = applicant && typeof applicant === 'object' && !Array.isArray(applicant) ? applicant : {};
  const fullName = typeof applicantData.fullName === 'string' ? applicantData.fullName.trim() : '';
  const email = typeof applicantData.email === 'string' ? applicantData.email.trim().toLowerCase() : '';
  const phone = typeof applicantData.phone === 'string' ? applicantData.phone.trim() : '';
  const normalizedResumeLink = typeof resumeLink === 'string' ? resumeLink.trim() : '';
  const normalizedOriginalName = typeof resumeOriginalName === 'string' ? resumeOriginalName.trim().slice(0, 120) : '';
  const normalizedOpportunityId = typeof opportunityId === 'string' ? opportunityId.trim() : '';

  const errors = [];
  if (!normalizedOpportunityId || !mongoose.Types.ObjectId.isValid(normalizedOpportunityId)) {
    errors.push('A valid opportunityId is required');
  }
  if (fullName.length < 2) errors.push('Full name is required');
  if (!EMAIL.test(email)) errors.push('A valid email is required');
  if (!PHONE.test(phone)) errors.push('A valid phone number is required');
  if (!isValidResumeLink(normalizedResumeLink)) {
    errors.push('Please upload a resume file or provide a valid http(s) resume link');
  }
  if (errors.length) throw new ApiError(400, errors.join('; '));

  const opportunity = await Opportunity.findOne({ _id: normalizedOpportunityId, status: 'ACTIVE' }).lean();
  if (!opportunity) throw new ApiError(404, 'This opportunity is no longer accepting applications');

  const application = await Application.create({
    opportunityId: normalizedOpportunityId,
    userId: req.user?.sub || null,
    applicant: { fullName, email, phone },
    resumeLink: normalizedResumeLink,
    resumeOriginalName: normalizedOriginalName,
  });

  await Opportunity.updateOne({ _id: normalizedOpportunityId }, { $inc: { 'metrics.applicationsCount': 1 } });
  queueApplicationEmail({ application, opportunity }); // fire-and-forget

  res.status(201).json({
    success: true,
    message: 'Application submitted',
    data: {
      applicationId: application._id,
      status: application.status,
      appliedAt: application.appliedAt,
      resumeLink: application.resumeLink,
      resumeOriginalName: application.resumeOriginalName,
      opportunity: { title: opportunity.title, companyName: opportunity.companyName },
    },
  });
});
