import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUserPrefs } from '../context/UserPrefsContext';

const PERSONA_LABEL = { investor: '📈 Investor', founder: '🚀 Founder', student: '🎓 Student' };

export default function Navbar({ onEditProfile, onRefresh, refreshing }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { persona, interests, clearPrefs } = useUserPrefs();

  const handleLogout = async () => {
    clearPrefs();
    await signOut(auth);
    navigate('/');
  };

  return (
    <header style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: '1rem', flexWrap: 'wrap',
      padding: '0.875rem 1.5rem',
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      marginBottom: '1.25rem',
    }}>
      {/* Brand + context */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem' }}>
            🧠 NewsMind <span style={{ color: 'var(--accent)' }}>AI</span>
          </span>
          <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>
            {PERSONA_LABEL[persona] || '🎓 Student'}
          </span>
        </div>
        {interests.length > 0 && (
          <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            {interests.join(' · ')}
          </p>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {user && (
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginRight: '0.25rem' }}>
            {user.displayName || user.email}
          </span>
        )}
        <button onClick={onRefresh} disabled={refreshing} className="btn btn-primary"
          style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
          {refreshing ? '⟳ Loading…' : '⟳ Refresh'}
        </button>
        <button onClick={onEditProfile} className="btn btn-ghost" style={{ fontSize: '0.8rem' }}>
          ⚙ Profile
        </button>
        <button onClick={handleLogout} className="btn btn-ghost"
          style={{ fontSize: '0.8rem', color: '#f87171', borderColor: 'rgba(248,113,113,0.3)' }}>
          Logout
        </button>
      </div>
    </header>
  );
}
