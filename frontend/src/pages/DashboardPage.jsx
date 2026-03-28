import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUserPrefs } from '../context/UserPrefsContext';
import { getNews, saveProfile } from '../services/api';
import NewsCard, { NewsCardSkeleton } from '../components/NewsCard';
import ChatPanel from '../components/ChatPanel';
import InterestSelector from '../components/InterestSelector';
import Navbar from '../components/Navbar';

const PERSONAS = [
  { id: 'investor', label: '📈 Investor' },
  { id: 'founder',  label: '🚀 Founder'  },
  { id: 'student',  label: '🎓 Student'  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { persona, interests, savePrefs } = useUserPrefs();
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Chat
  const [seedQuestion, setSeedQuestion] = useState('');

  // Profile edit drawer
  const [editOpen, setEditOpen] = useState(false);
  const [draftPersona, setDraftPersona] = useState(persona);
  const [draftInterests, setDraftInterests] = useState(interests);
  const [savingProfile, setSavingProfile] = useState(false);

  // ── Fetch news ──────────────────────────────────────────────────────────────
  const fetchFeed = useCallback(async (overridePersona, overrideInterests) => {
    setLoading(true);
    setError('');
    try {
      const data = await getNews({
        persona: overridePersona || persona,
        interests: overrideInterests || interests,
        userId: user?.uid,
      });
      setArticles(data.articles || []);
    } catch (err) {
      setError(err.message || 'Failed to load your news feed. Is the backend running?');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, [persona, interests, user]);

  // Load on mount
  useEffect(() => {
    fetchFeed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Profile edit save ───────────────────────────────────────────────────────
  const handleSaveProfile = async () => {
    if (!draftInterests.length) return;
    setSavingProfile(true);
    try {
      await saveProfile({
        userId: user?.uid,
        persona: draftPersona,
        interests: draftInterests,
        roleType: draftPersona,
        name: user?.displayName || '',
        email: user?.email || '',
      }).catch(() => {});

      savePrefs({ persona: draftPersona, interests: draftInterests });
      setEditOpen(false);
      fetchFeed(draftPersona, draftInterests);
    } finally {
      setSavingProfile(false);
    }
  };

  // ── Article → chat ──────────────────────────────────────────────────────────
  const handleAskArticle = (article) => {
    setSeedQuestion(`Explain the implications of this story: "${article.title}"`);
  };

  // Redirect to onboarding if no interests set
  useEffect(() => {
    if (!interests.length) {
      navigate('/onboarding');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)', padding: '1.25rem 1.5rem' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>

        <Navbar
          onEditProfile={() => { setDraftPersona(persona); setDraftInterests(interests); setEditOpen(v => !v); }}
          onRefresh={() => fetchFeed()}
          refreshing={loading}
        />

        {/* Profile edit drawer */}
        {editOpen && (
          <div className="card fade-up" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Edit your profile</h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {PERSONAS.map(p => (
                <button key={p.id} onClick={() => setDraftPersona(p.id)}
                  className={`chip ${draftPersona === p.id ? 'active' : ''}`}>
                  {p.label}
                </button>
              ))}
            </div>
            <InterestSelector selected={draftInterests} onChange={setDraftInterests} />
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
              <button onClick={handleSaveProfile} disabled={savingProfile || !draftInterests.length}
                className="btn btn-primary" style={{ fontSize: '0.875rem' }}>
                {savingProfile ? 'Saving…' : 'Save & reload feed'}
              </button>
              <button onClick={() => setEditOpen(false)} className="btn btn-ghost" style={{ fontSize: '0.875rem' }}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Two-column layout */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '1.25rem', alignItems: 'start' }}>

          {/* ── News feed ── */}
          <main>
            {/* Status bar */}
            {!loading && !error && articles.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: '1rem', padding: '0.6rem 1rem',
                background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)' }}>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  {articles.length} stories personalized for you
                </p>
                <span className="badge badge-green" style={{ fontSize: '0.65rem' }}>Live</span>
              </div>
            )}

            {/* Error */}
            {error && !loading && (
              <div style={{ padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)',
                background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.25)',
                color: '#f87171', marginBottom: '1rem', fontSize: '0.875rem' }}>
                ⚠️ {error}
              </div>
            )}

            {/* Skeletons */}
            {loading && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {Array.from({ length: 6 }).map((_, i) => <NewsCardSkeleton key={i} />)}
              </div>
            )}

            {/* Empty state */}
            {!loading && !error && articles.length === 0 && (
              <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🔍</p>
                <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>No stories found</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
                  Try adjusting your interests or refreshing the feed.
                </p>
                <button onClick={() => setEditOpen(true)} className="btn btn-primary" style={{ fontSize: '0.875rem' }}>
                  Edit interests
                </button>
              </div>
            )}

            {/* News grid */}
            {!loading && articles.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {articles.map(article => (
                  <NewsCard key={article.id || article.title} article={article} onAsk={handleAskArticle} />
                ))}
              </div>
            )}
          </main>

          {/* ── Chat sidebar ── */}
          <aside style={{ position: 'sticky', top: '1.25rem', height: 'calc(100vh - 2.5rem)' }}>
            <ChatPanel seedQuestion={seedQuestion} />
          </aside>
        </div>

        {/* Responsive: stack on small screens */}
        <style>{`
          @media (max-width: 900px) {
            div[style*="grid-template-columns: 1fr 380px"] {
              grid-template-columns: 1fr !important;
            }
            aside[style*="position: sticky"] {
              position: static !important;
              height: 500px !important;
            }
          }
        `}</style>
      </div>
    </div>
  );
}
