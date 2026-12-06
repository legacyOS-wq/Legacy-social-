import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool, ensureSchema } from './db.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import { requireCsrf } from './middleware/security.js';

const PORT = process.env.PORT || 4000;
const isProd = process.env.NODE_ENV === 'production';

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error('SESSION_SECRET missing or too short');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || false, credentials: true }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'LEGACY SOCIAL', time: new Date().toISOString() });
});

const PgStore = connectPgSimple(session);
app.use(session({
  store: new PgStore({ pool, createTableIfMissing: true }),
  name: 'legacy.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: isProd, maxAge: 7 * 24 * 60 * 60 * 1000 }
}));

app.use('/api', requireCsrf);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Bad JSON' });
  console.error('Error:', err.message);
  res.status(500).json({ error: 'Server error' });
});

try {
  await ensureSchema();
  app.listen(PORT, () => console.log('LEGACY SOCIAL api on port ' + PORT));
} catch (e) {
  console.error('Startup failed:', e.message);
  process.exit(1);
}
