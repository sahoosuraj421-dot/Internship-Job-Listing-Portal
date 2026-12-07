const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  opportunityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Opportunity', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  applicant: {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
  },
  resumeLink: { type: String, required: true, trim: true },
  resumeOriginalName: { type: String, trim: true, default: '' },
  status: { type: String, enum: ['PENDING', 'REVIEWED', 'ACCEPTED', 'REJECTED'], default: 'PENDING' },
  appliedAt: { type: Date, default: Date.now },
});

applicationSchema.index({ opportunityId: 1, 'applicant.email': 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
