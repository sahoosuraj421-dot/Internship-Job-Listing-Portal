require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const connectDB = require('./src/config/db');
const sanitize = require('./src/middleware/sanitize');
const { notFound, errorHandler } = require('./src/middleware/error');
const routes = require('./src/routes');

const app = express();
app.set('trust proxy', 1); // required behind Render's proxy for correct rate-limit IPs

const allowed = (process.env.CLIENT_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({
  origin(origin, cb) {
    if (!origin || allowed.includes(origin)) return cb(null, true); // !origin = curl/health probes
    cb(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Allow larger JSON payloads only for base64 resume uploads; keep all other endpoints capped at 50kb.
app.use('/api/v1/uploads/resume', express.json({ limit: '4mb' }));
app.use(express.json({ limit: '50kb' }));
app.use(sanitize);

app.get('/healthz', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ success: dbUp, status: dbUp ? 'ok' : 'db_down', uptime: process.uptime() });
});

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
}));
app.use('/api/v1', routes);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB().then(() => app.listen(PORT, () => console.log(`API listening on :${PORT}`)));
