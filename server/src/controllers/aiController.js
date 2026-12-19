const { z } = require('zod');
const Application = require('../models/Application');
const ollama = require('../services/ollama');
const { analysisMessages, coverLetterMessages } = require('../services/prompts');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const analyzeSchema = z.object({ applicationId: z.string().min(1, 'applicationId is required.') });
const coverLetterSchema = analyzeSchema.extend({
  tone: z.enum(['professional', 'enthusiastic', 'concise']).default('professional'),
});

const strings = (value, max) =>
  (Array.isArray(value) ? value : [])
    .map((v) => (typeof v === 'string' ? v : v?.question || v?.text || ''))
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, max);

/** Local models sometimes wrap JSON in prose; extract the first object defensively. */
function parseInsights(raw) {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    try {
      parsed = match ? JSON.parse(match[0]) : null;
    } catch {
      parsed = null;
    }
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new ApiError(502, 'The model returned an unreadable answer. Please try again.');
  }
  return {
    summary: String(parsed.summary || '').trim().slice(0, 600),
    keySkills: strings(parsed.keySkills, 8),
    interviewQuestions: strings(parsed.interviewQuestions, 6),
    tips: strings(parsed.tips, 5),
    generatedAt: new Date(),
  };
}

async function loadApplication(req) {
  const application = await Application.findOne({ _id: req.body.applicationId, user: req.user.id });
  if (!application) throw new ApiError(404, 'Application not found.');
  if (application.jobDescription.trim().length < 30) {
    throw new ApiError(400, 'Add a job description (at least a few sentences) to this application first.');
  }
  return application;
}

const status = asyncHandler(async (_req, res) => res.json(await ollama.status()));

const analyze = asyncHandler(async (req, res) => {
  const application = await loadApplication(req);
  const raw = await ollama.chat(analysisMessages(application), { json: true });
  application.aiInsights = parseInsights(raw);
  await application.save();
  res.json({ application });
});

const coverLetter = asyncHandler(async (req, res) => {
  const application = await loadApplication(req);
  const text = await ollama.chat(
    coverLetterMessages({ ...application.toObject(), applicant: req.user.name, tone: req.body.tone }),
    { temperature: 0.7 }
  );
  application.coverLetter = text.slice(0, 8000);
  await application.save();
  res.json({ application });
});

module.exports = { status, analyze, coverLetter, analyzeSchema, coverLetterSchema, parseInsights };
