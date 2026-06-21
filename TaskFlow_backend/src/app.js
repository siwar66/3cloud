require('dotenv').config();

const express      = require('express');
const cors         = require('cors');
const pool         = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

const authRoutes     = require('./routes/auth');
const tasksRoutes    = require('./routes/tasks');
const settingsRoutes = require('./routes/settings');

const app  = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map(s => s.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS: origin ${origin} not allowed`));
  },
  credentials: true,
}));

app.use(express.json());

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', db: 'disconnected' });
  }
});

app.use('/api/auth',     authRoutes);
app.use('/api/tasks',    tasksRoutes);
app.use('/api/settings', settingsRoutes);

app.use((_req, res) => res.status(404).json({ success: false, message: 'Not found' }));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`TaskFlow API running on http://localhost:${PORT}`);
  console.log(`ENV: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;
