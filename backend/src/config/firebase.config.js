/**
 * Firebase Admin SDK initializer.
 * Uses environment variables — no serviceAccountKey.json file needed.
 * Gracefully disables Firestore if credentials are missing.
 */
const admin = require('firebase-admin');

let _db = null;
let _auth = null;
let _initialized = false;

function initFirebase() {
  if (_initialized) return;
  _initialized = true;

  const { FIREBASE_PROJECT_ID, FIREBASE_PRIVATE_KEY, FIREBASE_CLIENT_EMAIL } = process.env;

  if (!FIREBASE_PROJECT_ID || !FIREBASE_PRIVATE_KEY || !FIREBASE_CLIENT_EMAIL) {
    console.warn(
      '⚠️  Firebase Admin: credentials missing in .env — Firestore persistence disabled.\n' +
      '   Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY to enable.'
    );
    return;
  }

  try {
    // Avoid re-initializing if the module is loaded multiple times
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: FIREBASE_PROJECT_ID,
          clientEmail: FIREBASE_CLIENT_EMAIL,
          // Handles both literal \n and escaped \\n in env vars
          privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    }

    _db = admin.firestore();
    _auth = admin.auth();
    console.log('🔥 Firebase Admin SDK initialized');
  } catch (err) {
    console.error('Firebase init failed:', err.message);
  }
}

initFirebase();

module.exports = {
  getDb: () => _db,
  getAuth: () => _auth,
  isFirebaseReady: () => _db !== null,
};
