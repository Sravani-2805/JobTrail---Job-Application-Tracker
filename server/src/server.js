const config = require('./config/env');
const connectDB = require('./config/db');
const createApp = require('./app');

async function start() {
  try {
    await connectDB();
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    console.error('Start MongoDB locally or run "docker compose up -d" from the project root.');
    process.exit(1);
  }
  if (config.env === 'production' && config.jwtSecret === 'dev-secret-change-me') {
    console.warn('WARNING: set a strong JWT_SECRET in production.');
  }
  createApp().listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
}

start();
