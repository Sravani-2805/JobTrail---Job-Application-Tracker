const { z } = require('zod');
const Application = require('../models/Application');
const { STATUSES, PRIORITIES } = require('../models/Application');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const optionalUrl = z.union([z.literal(''), z.string().trim().url('Enter a valid URL (include https://).')]);

const baseSchema = z.object({
  company: z.string().trim().min(1, 'Company is required.').max(100),
  role: z.string().trim().min(1, 'Role is required.').max(120),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  location: z.string().trim().max(100),
  jobUrl: optionalUrl,
  salary: z.string().trim().max(60),
  appliedDate: z.union([z.literal(''), z.null(), z.coerce.date()]),
  jobDescription: z.string().max(12000, 'Job description is too long (12,000 characters max).'),
  notes: z.string().max(4000),
});

const createSchema = baseSchema.partial().required({ company: true, role: true });
const updateSchema = baseSchema.partial().refine((v) => Object.keys(v).length > 0, {
  message: 'Provide at least one field to update.',
});

const clean = (body) => {
  const data = { ...body };
  if (data.appliedDate === '' || data.appliedDate === null) data.appliedDate = undefined;
  return data;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const list = asyncHandler(async (req, res) => {
  const filter = { user: req.user.id };
  if (req.query.status) {
    if (!STATUSES.includes(req.query.status)) throw new ApiError(400, 'Unknown status filter.');
    filter.status = req.query.status;
  }
  if (req.query.q) {
    const rx = new RegExp(escapeRegex(String(req.query.q).slice(0, 80)), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
  }
  const applications = await Application.find(filter).sort({ updatedAt: -1 });
  res.json({ applications });
});

const stats = asyncHandler(async (req, res) => {
  const rows = await Application.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => { byStatus[r._id] = r.count; });

  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);
  const submitted = total - byStatus.wishlist;
  const responded = byStatus.interview + byStatus.offer + byStatus.rejected;
  const responseRate = submitted ? Math.round((responded / submitted) * 100) : 0;
  res.json({ total, byStatus, submitted, responseRate });
});

const create = asyncHandler(async (req, res) => {
  const application = await Application.create({ ...clean(req.body), user: req.user.id });
  res.status(201).json({ application });
});

const getOne = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, user: req.user.id });
  if (!application) throw new ApiError(404, 'Application not found.');
  res.json({ application });
});

const update = asyncHandler(async (req, res) => {
  const data = clean(req.body);
  const set = { ...data };
  const unset = {};
  if (req.body.appliedDate === '' || req.body.appliedDate === null) {
    delete set.appliedDate;
    unset.appliedDate = 1;
  }
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { $set: set, ...(Object.keys(unset).length ? { $unset: unset } : {}) },
    { new: true, runValidators: true }
  );
  if (!application) throw new ApiError(404, 'Application not found.');
  res.json({ application });
});

const remove = asyncHandler(async (req, res) => {
  const deleted = await Application.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  if (!deleted) throw new ApiError(404, 'Application not found.');
  res.status(204).end();
});

module.exports = { list, stats, create, getOne, update, remove, createSchema, updateSchema };
