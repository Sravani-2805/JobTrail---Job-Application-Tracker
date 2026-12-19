const { app, request, registerUser, authed } = require('./helpers');

describe('Auth API', () => {
  test('registers a user and returns a token without the password', async () => {
    const { res } = await registerUser({ email: 'sravani@test.dev' });
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Test User', email: 'sravani@test.dev' });
    expect(res.body.user.password).toBeUndefined();
  });

  test('rejects invalid registration input with field errors', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: '123' });
    expect(res.status).toBe(400);
    expect(res.body.errors.map((e) => e.field)).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });

  test('rejects duplicate email', async () => {
    await registerUser({ email: 'dup@test.dev' });
    const { res } = await registerUser({ email: 'dup@test.dev' });
    expect(res.status).toBe(409);
  });

  test('logs in with correct credentials and rejects wrong password', async () => {
    const { body } = await registerUser({ email: 'login@test.dev' });
    const ok = await request(app).post('/api/auth/login').send({ email: body.email, password: body.password });
    expect(ok.status).toBe(200);
    const bad = await request(app).post('/api/auth/login').send({ email: body.email, password: 'wrong-password' });
    expect(bad.status).toBe(401);
  });

  test('/me requires a valid token', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    const { token } = await registerUser();
    const res = await request(app).get('/api/auth/me').set(authed(token));
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBeDefined();
  });
});
