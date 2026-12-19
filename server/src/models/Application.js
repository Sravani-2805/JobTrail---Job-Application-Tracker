const mongoose = require('mongoose');

const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
const PRIORITIES = ['low', 'medium', 'high'];

const insightsSchema = new mongoose.Schema(
  {
    summary: String,
    keySkills: [String],
    interviewQuestions: [String],
    tips: [String],
    generatedAt: Date,
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    status: { type: String, enum: STATUSES, default: 'wishlist' },
    priority: { type: String, enum: PRIORITIES, default: 'medium' },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    jobUrl: { type: String, trim: true, default: '' },
    salary: { type: String, trim: true, maxlength: 60, default: '' },
    appliedDate: { type: Date },
    jobDescription: { type: String, maxlength: 12000, default: '' },
    notes: { type: String, maxlength: 4000, default: '' },
    aiInsights: { type: insightsSchema, default: undefined },
    coverLetter: { type: String, maxlength: 8000, default: '' },
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, updatedAt: -1 });

applicationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.user;
    return ret;
  },
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;
module.exports.PRIORITIES = PRIORITIES;
