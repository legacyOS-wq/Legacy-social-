import { Router } from 'express';
import argon2 from 'argon2';
import crypto from 'node:crypto';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { pool } from '../db.js';
import { requireCsrf } from '../middleware/security.js';

const router = Router();
const h = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const HASH_OPTS = { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 };
const DUMMY = await argon2.hash('timing-equalizer-password', HASH_OPTS);

const limiter = (max, minutes) => rateLimit({
  windowMs: minutes * 60 * 1000,
  limit: max,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please try again later.' }
});

const registerSchema = z.object({
  username: z.string().trim().min(3, 'Username must be at least 3 characters').max(24, 'Username is too long')
    .regex(/^[a-zA-Z0-9_.]+$/, 'Username: letters, numbers, _ and . only'),
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(254),
  password: z.string().min(10, 'Password must be at least 10 characters').max(128, 'Password is too long')
});
const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your username or email').max(254),
  password: z.string().min(1, 'Enter your password').max(128)
});

function startSession(req, res, user, status = 200) {
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: 'Session error' });
    req.session.userId = user.id;
    req.session.csrf = crypto.randomBytes(32).toString('hex');
    req.session.save((err2) => {
      if (err2) return res.status(500).json({ error: 'Session error' });
      res.status(status).json({ user, csrfToken: req.session.csrf });
    });
  });
}

router.get('/me', h(async (req, res) => {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(32).toString('hex');
  let user = null;
  if (req.session.userId) {
    const r = await pool.query('SELECT id, username, email FROM users WHERE id = $1', [req.session.userId]);
    user = r.rows[0] || null;
    if (!user) delete req.session.userId;
  }
  res.json({ user, csrfToken: req.session.csrf });
}));

router.post('/register', limiter(10, 60), requireCsrf, h(async (req, res) => {
  const p = registerSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const { username, email, password } = p.data;
  const hash = await argon2.hash(password, HASH_OPTS);
  try {
    const r = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email',
      [username, email, hash]
    );
    startSession(req, res, r.rows[0], 201);
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'That username or email is already in use' });
    throw e;
  }
}));

router.post('/login', limiter(10, 15), requireCsrf, h(async (req, res) => {
  const p = loginSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  const { identifier, password } = p.data;
  const r = await pool.query(
    'SELECT id, username, email, password_hash FROM users WHERE lower(username) = lower($1) OR lower(email) = lower($1) LIMIT 1',
    [identifier]
  );
  const row = r.rows[0];
  const ok = await argon2.verify(row ? row.password_hash : DUMMY, password);
  if (!row || !ok) return res.status(401).json({ error: 'Incorrect username/email or password' });
  startSession(req, res, { id: row.id, username: row.username, email: row.email });
}));

router.post('/logout', requireCsrf, (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('legacy.sid');
    res.json({ ok: true });
  });
});

export default router;
