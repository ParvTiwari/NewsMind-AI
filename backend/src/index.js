require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const rateLimit = require('express-rate-limit');

const newsRoutes = require('./routes/news.routes');
const userRoutes = require('./routes/user.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Security ───────────────────────────────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '10mb' }));

// ─── Rate Limiting ──────────────────────────────────────────────────────────
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});

// Stricter limit for AI endpoints to control LLM costs
const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'AI request limit reached. Please wait a moment.' },
});

app.use('/api/', generalLimiter);
app.use('/api/askNews', aiLimiter);

// ─── Routes ─────────────────────────────────────────────────────────────────
app.use('/api', newsRoutes);
app.use('/api', userRoutes);

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'newsmind-backend',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  });
});

app.get('/', (req, res) => res.send('NewsMind AI Backend 🚀'));

// ─── 404 ────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` }));

// ─── Global Error Handler ────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🚀 NewsMind AI Backend running at http://localhost:${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   News API    : ${process.env.NEWS_API_KEY ? '✅ Configured' : '⚠️  Missing (mock data fallback active)'}`);
  console.log(`   Groq LLM    : ${process.env.GROQ_API_KEY ? '✅ Configured' : '⚠️  Missing (static fallback active)'}`);
  console.log(`   Firebase    : ${process.env.FIREBASE_PROJECT_ID ? '✅ Configured' : '⚠️  Missing (in-memory store active)'}\n`);
});

module.exports = app;
