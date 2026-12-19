const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config/env');
const { notFound, errorHandler } = require('./middleware/errorHandler');

function limiter(windowMs, max, message) {
  if (config.env === 'test') return (_req, _res, next) => next();
  return rateLimit({ windowMs, max, standardHeaders: true, legacyHeaders: false, message: { message } });
}

function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: '100kb' }));
  if (config.env !== 'test') app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', uptime: process.uptime() }));
  app.use('/api/auth', limiter(15 * 60 * 1000, 40, 'Too many attempts. Try again in a few minutes.'), require('./routes/authRoutes'));
  app.use('/api/applications', require('./routes/applicationRoutes'));
  app.use('/api/ai', limiter(10 * 60 * 1000, 40, 'AI request limit reached. Try again shortly.'), require('./routes/aiRoutes'));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
