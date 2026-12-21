const path = require('node:path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const config = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const legalRoutes = require('./routes/legal.routes');
const legalController = require('./controllers/legal.controller');
const { getPool } = require('./config/database');
const { errorHandler, notFound } = require('./middleware/errors');
const { clientKey } = require('./utils/client-key');

const app = express();

app.disable('x-powered-by');
// Plesk IIS is the single reverse-proxy hop in front of IISNode. This allows
// express-rate-limit to read the real client IP from X-Forwarded-For instead
// of rejecting every /api request with ERR_ERL_UNEXPECTED_X_FORWARDED_FOR.
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.corsOrigin === '*' ? true : config.corsOrigin.split(',') }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 500,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: clientKey,
  }),
);

app.get('/api/health', (_req, res) => res.json({ success: true, message: 'Thakor Online API is healthy.' }));
app.get('/api/health/database', async (_req, res) => {
  try {
    const pool = await getPool();
    await pool.request().query('SELECT 1 AS connected');
    res.json({
      success: true,
      message: 'SQL Server connection is healthy.',
    });
  } catch (error) {
    console.error('Database health check failed:', error.message);
    res.status(503).json({
      success: false,
      message: 'API is running, but SQL Server is unavailable.',
    });
  }
});
app.get('/privacy-policy', legalController.privacyPage);
app.get('/terms-and-conditions', legalController.termsPage);
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/legal', legalRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
