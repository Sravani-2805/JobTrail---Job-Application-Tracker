const { app, request, registerUser, authed } = require('./helpers');

const sample = { company: 'Siemens', role: 'AI Intern', status: 'applied' };

describe('Applications API', () => {
  test('requires authentication', async () => {
    expect((await request(app).get('/api/applications')).status).toBe(401);
  });

  test('creates, lists, updates and deletes an application', async () => {
    const { token } = await registerUser();

    const created = await request(app).post('/api/applications').set(authed(token)).send(sample);
    expect(created.status).toBe(201);
    const { id } = created.body.application;
    expect(created.body.application).toMatchObject({ company: 'Siemens', priority: 'medium' });

    const list = await request(app).get('/api/applications').set(authed(token));
    expect(list.body.applications).toHaveLength(1);

    const updated = await request(app).patch(`/api/applications/${id}`).set(authed(token)).send({ status: 'interview' });
    expect(updated.status).toBe(200);
    expect(updated.body.application.status).toBe('interview');

    const del = await request(app).delete(`/api/applications/${id}`).set(authed(token));
    expect(del.status).toBe(204);
    expect((await request(app).get(`/api/applications/${id}`).set(authed(token))).status).toBe(404);
  });

  test('validates input', async () => {
    const { token } = await registerUser();
    const missing = await request(app).post('/api/applications').set(authed(token)).send({ company: 'X' });
    expect(missing.status).toBe(400);
    const badStatus = await request(app).post('/api/applications').set(authed(token)).send({ ...sample, status: 'hired' });
    expect(badStatus.status).toBe(400);
    const badUrl = await request(app).post('/api/applications').set(authed(token)).send({ ...sample, jobUrl: 'not a url' });
    expect(badUrl.status).toBe(400);
    const badId = await request(app).get('/api/applications/123').set(authed(token));
    expect(badId.status).toBe(400);
  });

  test("users cannot read or modify each other's applications", async () => {
    const a = await registerUser();
    const b = await registerUser();
    const { body } = await request(app).post('/api/applications').set(authed(a.token)).send(sample);
    const id = body.application.id;

    expect((await request(app).get(`/api/applications/${id}`).set(authed(b.token))).status).toBe(404);
    expect((await request(app).patch(`/api/applications/${id}`).set(authed(b.token)).send({ status: 'offer' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${id}`).set(authed(b.token))).status).toBe(404);
    expect((await request(app).get('/api/applications').set(authed(b.token))).body.applications).toHaveLength(0);
  });

  test('filters by search text and status', async () => {
    const { token } = await registerUser();
    await request(app).post('/api/applications').set(authed(token)).send(sample);
    await request(app).post('/api/applications').set(authed(token)).send({ company: 'Zoho', role: 'Developer' });

    const q = await request(app).get('/api/applications?q=zoh').set(authed(token));
    expect(q.body.applications).toHaveLength(1);
    const s = await request(app).get('/api/applications?status=applied').set(authed(token));
    expect(s.body.applications).toHaveLength(1);
    expect((await request(app).get('/api/applications?status=bogus').set(authed(token))).status).toBe(400);
  });

  test('computes stats', async () => {
    const { token } = await registerUser();
    for (const status of ['wishlist', 'applied', 'interview', 'rejected']) {
      await request(app).post('/api/applications').set(authed(token)).send({ ...sample, status });
    }
    const res = await request(app).get('/api/applications/stats').set(authed(token));
    expect(res.body).toMatchObject({ total: 4, submitted: 3, responseRate: 67 });
    expect(res.body.byStatus.interview).toBe(1);
  });
});
