import { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { Link, useNavigate } from 'react-router-dom';
import { saveProfile } from '../services/api';

export default function SignupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('Please enter your name.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }

    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(credential.user, { displayName: name.trim() });

      // Save initial profile to backend → Firestore
      await saveProfile({
        userId: credential.user.uid,
        name: name.trim(),
        email: email.trim(),
        persona: 'student',
        interests: [],
      }).catch(() => {});

      navigate('/onboarding');
    } catch (err) {
      const msg =
        err.code === 'auth/email-already-in-use'
          ? 'An account with this email already exists.'
          : err.code === 'auth/invalid-email'
          ? 'Please enter a valid email address.'
          : err.message;
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      await saveProfile({
        userId: user.uid,
        name: user.displayName || '',
        email: user.email || '',
        persona: 'student',
        interests: [],
      }).catch(() => {});
      navigate('/onboarding');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google sign-up failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-layout">
      {/* Brand panel */}
      <div className="auth-brand" style={{
        background: 'var(--bg-surface)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '3rem', gap: '2rem',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🧠</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '0.75rem' }}>
            NewsMind <span style={{ color: 'var(--accent)' }}>AI</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', maxWidth: 280, lineHeight: 1.6 }}>
            Join thousands of investors, founders, and students who read smarter.
          </p>
        </div>
        <div style={{ padding: '1.5rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)', maxWidth: 280, width: '100%' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-display)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>What you get</p>
          {['AI summaries on every article', 'Personalized by role & interest', 'Chat Q&A on today\'s news', 'Free — no credit card needed'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
              <span style={{ color: 'var(--accent)' }}>✓</span> {f}
            </div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '3rem 2rem', background: 'var(--bg-base)',
      }}>
        <div style={{ width: '100%', maxWidth: 400 }} className="fade-up">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', marginBottom: '0.5rem' }}>
            Create your account
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Already have one? <Link to="/login" style={{ color: 'var(--accent)' }}>Sign in</Link>
          </p>

          {error && <div className="form-error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

          <button
            onClick={handleGoogleSignup}
            disabled={loading}
            className="btn btn-secondary"
            style={{ width: '100%', justifyContent: 'center', marginBottom: '1.25rem', fontSize: '0.9rem' }}
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="" style={{ width: 18, height: 18 }} />
            Sign up with Google
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <form onSubmit={handleEmailSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label>Full name</label>
              <input className="input" type="text" value={name} onChange={e => setName(e.target.value)}
                placeholder="Your name" required autoComplete="name" />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" required autoComplete="email" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Min. 6 characters" required autoComplete="new-password" />
            </div>
            <div className="form-group">
              <label>Confirm password</label>
              <input className="input" type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
                placeholder="Repeat your password" required autoComplete="new-password" />
            </div>
            <button type="submit" disabled={loading} className="btn btn-primary"
              style={{ justifyContent: 'center', marginTop: '0.5rem' }}>
              {loading ? 'Creating account…' : 'Create account →'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
