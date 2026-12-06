import crypto from 'node:crypto';

export function requireCsrf(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const sent = req.get('x-csrf-token') || '';
  const real = (req.session && req.session.csrf) || '';
  const ok = sent.length > 0 && sent.length === real.length &&
    crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(real));
  if (!ok) return res.status(403).json({ error: 'Invalid CSRF token' });
  next();
}

export function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) return res.status(401).json({ error: 'Login required' });
  next();
}
