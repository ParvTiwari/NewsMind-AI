import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { saveProfile } from '../services/api';

const PERSONAS = [
  { id: 'investor', emoji: '📈', label: 'Investor', desc: 'Market signals, risk/reward, portfolio implications' },
  { id: 'founder',  emoji: '🚀', label: 'Founder',  desc: 'Competitive moves, funding signals, GTM shifts' },
  { id: 'student',  emoji: '🎓', label: 'Student',  desc: 'Plain-language explainers, business fundamentals' },
];

// Must match backend KEYWORD_MAP keys exactly
const INTERESTS = [
  { id: 'markets',    label: 'Markets',    emoji: '📊' },
  { id: 'startups',   label: 'Startups',   emoji: '🌱' },
  { id: 'ai',         label: 'AI & Tech',  emoji: '🤖' },
  { id: 'policy',     label: 'Policy',     emoji: '🏛️' },
  { id: 'commodities',label: 'Commodities',emoji: '🛢️' },
  { id: 'earnings',   label: 'Earnings',   emoji: '💰' },
];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { savePrefs } = useUserPrefs();

  const [persona, setPersona] = useState('student');
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const toggleInterest = (id) => {
    setInterests(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleLaunch = async () => {
    if (!interests.length) {
      setError('Pick at least one interest to personalize your feed.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      // Save to backend → Firestore
      await saveProfile({
        userId: user.uid,
        name: user.displayName || '',
        email: user.email || '',
        persona,
        interests,
        roleType: persona,
      });

      // Save locally so dashboard has it immediately
      savePrefs({ persona, interests });
      navigate('/dashboard');
    } catch (err) {
      // Even if backend save fails, let user continue with local state
      savePrefs({ persona, interests });
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: '2rem 1.5rem' }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }} className="fade-up">

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🧠</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '0.5rem' }}>
            Set up your newsroom
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Tell us who you are and what you care about. Takes 30 seconds.
          </p>
        </div>

        {/* Step 1 — Persona */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-secondary)',
            textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
            1 — Who are you?
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
            {PERSONAS.map(p => (
              <button key={p.id} onClick={() => setPersona(p.id)}
                style={{
                  padding: '1.25rem', borderRadius: 'var(--radius-lg)', textAlign: 'left', cursor: 'pointer',
                  border: `1px solid ${persona === p.id ? 'var(--accent)' : 'var(--border)'}`,
                  background: persona === p.id ? 'var(--accent-dim)' : 'var(--bg-surface)',
                  transition: 'all 0.15s',
                }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{p.emoji}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.25rem',
                  color: persona === p.id ? 'var(--accent)' : 'var(--text-primary)' }}>
                  {p.label}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Step 2 — Interests */}
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-secondary)',
            textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '1rem' }}>
            2 — What do you follow?
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            {INTERESTS.map(i => (
              <button key={i.id} onClick={() => toggleInterest(i.id)}
                className={`chip ${interests.includes(i.id) ? 'active' : ''}`}>
                {i.emoji} {i.label}
              </button>
            ))}
          </div>
          {error && <p style={{ color: '#f87171', fontSize: '0.85rem', marginTop: '0.75rem' }}>{error}</p>}
        </div>

        {/* Launch */}
        <button onClick={handleLaunch} disabled={loading} className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', fontSize: '1rem', padding: '0.9rem' }}>
          {loading ? 'Setting up your newsroom…' : 'Launch my newsroom →'}
        </button>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: '1rem' }}>
          You can change these settings anytime from the dashboard.
        </p>
      </div>
    </div>
  );
}
