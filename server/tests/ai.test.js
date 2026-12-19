jest.mock('../src/services/ollama');
const ollama = require('../src/services/ollama');
const ApiError = require('../src/utils/ApiError');
const { parseInsights } = require('../src/controllers/aiController');
const { app, request, registerUser, authed } = require('./helpers');

const JD = 'We need an engineer with strong Python, REST API design, MongoDB and communication skills for our platform team.';

async function createApp(token, jobDescription = JD) {
  const res = await request(app).post('/api/applications').set(authed(token)).send({ company: 'Acme', role: 'Engineer', jobDescription });
  return res.body.application.id;
}

describe('AI API (Ollama mocked)', () => {
  beforeEach(() => jest.resetAllMocks());

  test('analyze stores structured insights on the application', async () => {
    const { token } = await registerUser();
    const id = await createApp(token);
    ollama.chat.mockResolvedValue(JSON.stringify({
      summary: 'Platform engineer role.', keySkills: ['Python', 'MongoDB'],
      interviewQuestions: ['Explain REST.'], tips: ['Highlight APIs.'],
    }));

    const res = await request(app).post('/api/ai/analyze').set(authed(token)).send({ applicationId: id });
    expect(res.status).toBe(200);
    expect(res.body.application.aiInsights.keySkills).toEqual(['Python', 'MongoDB']);
    expect(ollama.chat).toHaveBeenCalledWith(expect.any(Array), { json: true });
  });

  test('analyze requires a job description', async () => {
    const { token } = await registerUser();
    const id = await createApp(token, '');
    const res = await request(app).post('/api/ai/analyze').set(authed(token)).send({ applicationId: id });
    expect(res.status).toBe(400);
    expect(ollama.chat).not.toHaveBeenCalled();
  });

  test('surfaces a friendly error when Ollama is offline', async () => {
    const { token } = await registerUser();
    const id = await createApp(token);
    ollama.chat.mockRejectedValue(new ApiError(503, 'Ollama is not running.'));
    const res = await request(app).post('/api/ai/analyze').set(authed(token)).send({ applicationId: id });
    expect(res.status).toBe(503);
    expect(res.body.message).toMatch(/Ollama/);
  });

  test('generates and saves a cover letter', async () => {
    const { token } = await registerUser();
    const id = await createApp(token);
    ollama.chat.mockResolvedValue('Dear Hiring Team, ...');
    const res = await request(app).post('/api/ai/cover-letter').set(authed(token)).send({ applicationId: id, tone: 'concise' });
    expect(res.status).toBe(200);
    expect(res.body.application.coverLetter).toMatch(/Dear Hiring Team/);
  });

  test("cannot analyze another user's application", async () => {
    const a = await registerUser();
    const b = await registerUser();
    const id = await createApp(a.token);
    const res = await request(app).post('/api/ai/analyze').set(authed(b.token)).send({ applicationId: id });
    expect(res.status).toBe(404);
  });
});

describe('parseInsights', () => {
  test('extracts JSON wrapped in prose and normalises fields', () => {
    const out = parseInsights('Sure! {"summary":"Hi","keySkills":["A"],"interviewQuestions":[{"question":"Q?"}],"tips":[]} Hope that helps');
    expect(out.interviewQuestions).toEqual(['Q?']);
    expect(out.keySkills).toEqual(['A']);
  });

  test('throws on unreadable output', () => {
    expect(() => parseInsights('no json here')).toThrow(/unreadable/);
  });
});
