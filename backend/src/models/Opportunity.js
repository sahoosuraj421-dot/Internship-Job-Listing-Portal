const mongoose = require('mongoose');
const opportunitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 150 },
  companyName: { type: String, required: true, trim: true, maxlength: 100 },
  domain: { type: String, required: true, trim: true, index: true },
  location: { type: String, required: true, trim: true },
  experience: { type: String, required: true, trim: true },
  description: { type: String, required: true, maxlength: 10000 },
  applicationLink: { type: String, trim: true },
  status: { type: String, enum: ['ACTIVE', 'EXPIRED', 'DRAFT'], default: 'ACTIVE' },
  metrics: {
    viewsCount: { type: Number, default: 0 },
    applicationsCount: { type: Number, default: 0 },
  },
}, { timestamps: true });
opportunitySchema.index({ domain: 1, status: 1, createdAt: -1 });
opportunitySchema.index({ title: 'text', companyName: 'text', description: 'text' });
module.exports = mongoose.model('Opportunity', opportunitySchema);
