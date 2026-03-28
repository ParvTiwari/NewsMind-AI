const { getAuth } = require('../config/firebase.config');

/**
 * optionalAuth — Extracts user from Bearer token if present, never blocks.
 * Populates req.user = { uid, email, ... } or null.
 */
async function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = header.slice(7);
  const auth = getAuth();
  if (!auth) {
    req.user = null;
    return next();
  }

  try {
    req.user = await auth.verifyIdToken(token);
  } catch {
    req.user = null;
  }
  next();
}

/**
 * requireAuth — Blocks unauthenticated requests with 401.
 */
async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: no token provided' });
  }

  const token = header.slice(7);
  const auth = getAuth();
  if (!auth) {
    return res.status(503).json({ error: 'Auth service is not configured on the server' });
  }

  try {
    req.user = await auth.verifyIdToken(token);
    next();
  } catch (err) {
    res.status(401).json({ error: 'Unauthorized: invalid or expired token' });
  }
}

module.exports = { optionalAuth, requireAuth };
