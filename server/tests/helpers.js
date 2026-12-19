const request = require('supertest');
const createApp = require('../src/app');

const app = createApp();

async function registerUser(overrides = {}) {
  const body = { name: 'Test User', email: `user${Math.random().toString(36).slice(2)}@test.dev`, password: 'password123', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  return { token: res.body.token, user: res.body.user, body, res };
}

const authed = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, request, registerUser, authed };
