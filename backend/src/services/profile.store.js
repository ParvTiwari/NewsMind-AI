/**
 * Profile Store
 * Persists user profiles to Firestore when available.
 * Falls back to an in-memory Map when Firebase is not configured.
 * This means the app works in all environments — with or without Firebase.
 */
const { getDb, isFirebaseReady } = require('../config/firebase.config');

// In-memory fallback store
const memoryStore = new Map();

const COLLECTION = 'users';

function defaultProfile(userId = 'guest') {
  return {
    userId,
    persona: 'student',
    interests: ['markets', 'ai'],
    roleType: 'student',
    name: '',
    email: '',
    updatedAt: new Date().toISOString(),
  };
}

// ─── Firestore operations ────────────────────────────────────────────────────

async function getProfileFromFirestore(userId) {
  const db = getDb();
  const snap = await db.collection(COLLECTION).doc(userId).get();
  if (!snap.exists) return null;
  return snap.data();
}

async function saveProfileToFirestore(userId, profile) {
  const db = getDb();
  await db
    .collection(COLLECTION)
    .doc(userId)
    .set(profile, { merge: true });
}

// ─── Public API ──────────────────────────────────────────────────────────────

async function getProfile(userId = 'guest') {
  const id = userId.trim() || 'guest';

  if (isFirebaseReady()) {
    try {
      const profile = await getProfileFromFirestore(id);
      if (profile) return profile;
    } catch (err) {
      console.warn('[ProfileStore] Firestore read failed, using memory fallback:', err.message);
    }
  }

  return memoryStore.get(id) || defaultProfile(id);
}

async function upsertProfile(input = {}) {
  const userId = (input.userId || 'guest').trim();
  const current = memoryStore.get(userId) || defaultProfile(userId);

  const next = {
    ...current,
    ...input,
    userId,
    interests: Array.isArray(input.interests) ? input.interests : current.interests,
    updatedAt: new Date().toISOString(),
  };

  // Always write to memory (fast reads)
  memoryStore.set(userId, next);

  // Also persist to Firestore when available
  if (isFirebaseReady()) {
    try {
      await saveProfileToFirestore(userId, next);
    } catch (err) {
      console.warn('[ProfileStore] Firestore write failed, data saved in memory only:', err.message);
    }
  }

  return next;
}

module.exports = { getProfile, upsertProfile };
