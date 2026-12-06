import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { pool } from '../db.js';
import { requireAuth } from '../middleware/security.js';

const router = Router();
const h = (fn) => (req, res, next) => fn(req, res, next).catch(next);
const NAME_RE = /^[a-zA-Z0-9_.]{3,24}$/;

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Slow down a little and try again.' }
});

const profileSchema = z.object({
  displayName: z.string().trim().max(50, 'Display name must be 50 characters or less'),
  bio: z.string().trim().max(160, 'Bio must be 160 characters or less')
});

router.patch('/me', writeLimiter, requireAuth, h(async (req, res) => {
  const p = profileSchema.safeParse(req.body);
  if (!p.success) return res.status(400).json({ error: p.error.issues[0].message });
  await pool.query('UPDATE users SET display_name = $2, bio = $3 WHERE id = $1',
    [req.session.userId, p.data.displayName || null, p.data.bio || null]);
  res.json({ ok: true });
}));

router.get('/:username', h(async (req, res) => {
  if (!NAME_RE.test(req.params.username)) return res.status(404).json({ error: 'User not found' });
  const r = await pool.query(`
    SELECT u.id, u.username, u.display_name, u.bio, u.verified, u.created_at,
      (SELECT count(*)::int FROM follows WHERE following_id = u.id) AS followers,
      (SELECT count(*)::int FROM follows WHERE follower_id = u.id) AS following,
      EXISTS (SELECT 1 FROM follows WHERE follower_id = $2 AND following_id = u.id) AS is_following
    FROM users u WHERE lower(u.username) = lower($1)`,
    [req.params.username, req.session.userId || null]);
  const u = r.rows[0];
  if (!u) return res.status(404).json({ error: 'User not found' });
  res.json({ profile: {
    id: u.id, username: u.username, displayName: u.display_name, bio: u.bio, verified: u.verified,
    createdAt: u.created_at, followers: u.followers, following: u.following, isFollowing: u.is_following
  } });
}));

async function targetId(username) {
  if (!NAME_RE.test(username)) return null;
  const r = await pool.query('SELECT id FROM users WHERE lower(username) = lower($1)', [username]);
  return r.rows[0] ? r.rows[0].id : null;
}

router.post('/:username/follow', writeLimiter, requireAuth, h(async (req, res) => {
  const id = await targetId(req.params.username);
  if (!id) return res.status(404).json({ error: 'User not found' });
  if (id === req.session.userId) return res.status(400).json({ error: "You can't follow yourself" });
  await pool.query('INSERT INTO follows (follower_id, following_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
    [req.session.userId, id]);
  res.json({ ok: true });
}));

router.delete('/:username/follow', writeLimiter, requireAuth, h(async (req, res) => {
  const id = await targetId(req.params.username);
  if (!id) return res.status(404).json({ error: 'User not found' });
  await pool.query('DELETE FROM follows WHERE follower_id = $1 AND following_id = $2', [req.session.userId, id]);
  res.json({ ok: true });
}));

export default router;
