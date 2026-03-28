const { getProfile, upsertProfile } = require('../services/profile.store');
const { normalizeInterest } = require('../services/personalization.service');

function parseInterests(raw) {
  if (!raw) return undefined;
  if (Array.isArray(raw)) return raw.map(normalizeInterest).filter(Boolean);
  return String(raw).split(',').map(normalizeInterest).filter(Boolean);
}

// GET /api/profile/:userId
async function getUserProfile(req, res) {
  const userId = req.params.userId || req.user?.uid || 'guest';
  const profile = await getProfile(userId);
  res.json({ profile });
}

// POST /api/profile
async function saveUserProfile(req, res) {
  const { userId, persona, interests, roleType, name, email } = req.body || {};

  if (!userId) {
    return res.status(400).json({ error: '"userId" is required' });
  }

  const profile = await upsertProfile({
    userId: userId.trim(),
    persona,
    interests: parseInterests(interests),
    roleType: roleType || persona,
    name,
    email,
  });

  res.json({ profile });
}

module.exports = { getUserProfile, saveUserProfile };
