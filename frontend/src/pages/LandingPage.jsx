import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: '⚡',
    title: 'Real-time AI Summaries',
    desc: 'Every article distilled into 2 bullets + a "Why it matters" insight tailored to your role.',
  },
  {
    icon: '🎯',
    title: 'Interest-Based Feed',
    desc: 'Markets, AI, Startups, Policy, Commodities — your feed, ranked by relevance and recency.',
  },
  {
    icon: '💬',
    title: 'Chat with the News',
    desc: 'Ask anything. Get bullet-point answers grounded in today\'s actual headlines.',
  },
];

const PERSONAS = [
  { emoji: '📈', label: 'Investor', desc: 'Market signals, sector risks, portfolio implications' },
  { emoji: '🚀', label: 'Founder', desc: 'Competitive moves, funding signals, GTM shifts' },
  { emoji: '🎓', label: 'Student', desc: 'Plain-language explainers, business fundamentals' },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>

      {/* ── Navbar ── */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1.25rem 2rem', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 10,
        background: 'rgba(10,11,15,0.85)', backdropFilter: 'blur(12px)',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem' }}>
          🧠 NewsMind <span style={{ color: 'var(--accent)' }}>AI</span>
        </span>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <Link to="/login"><button className="btn btn-ghost">Login</button></Link>
          <Link to="/signup"><button className="btn btn-primary">Get started →</button></Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ padding: '6rem 2rem 4rem', textAlign: 'center', maxWidth: 800, margin: '0 auto' }}
        className="fade-up">
        <div className="badge badge-green" style={{ marginBottom: '1.5rem', fontSize: '0.75rem' }}>
          AI-native news intelligence
        </div>
        <h1 style={{
          fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
          fontFamily: 'var(--font-display)', fontWeight: 800,
          lineHeight: 1.1, marginBottom: '1.5rem', color: 'var(--text-primary)'
        }}>
          News that thinks<br />
          <span style={{ color: 'var(--accent)' }}>just like you do</span>
        </h1>
        <p style={{ fontSize: '1.125rem', color: 'var(--text-secondary)', maxWidth: 560, margin: '0 auto 2.5rem' }}>
          Personalized business news powered by LLMs. Summaries, insights, and Q&A grounded
          in real headlines — tailored to your role.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/signup"><button className="btn btn-primary" style={{ fontSize: '1rem', padding: '0.8rem 2rem' }}>Start for free →</button></Link>
          <Link to="/login"><button className="btn btn-secondary" style={{ fontSize: '1rem', padding: '0.8rem 2rem' }}>Sign in</button></Link>
        </div>
      </section>

      {/* ── Personas ── */}
      <section style={{ padding: '2rem', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          {PERSONAS.map((p) => (
            <div key={p.label} className="card fade-up" style={{ textAlign: 'center', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = ''}>
              <div style={{ fontSize: '2.5rem', marginBottom: '0.75rem' }}>{p.emoji}</div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', marginBottom: '0.4rem' }}>{p.label}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '4rem 2rem', maxWidth: 1100, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '2.5rem' }}>
          Everything you need, nothing you don't
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
          {FEATURES.map((f) => (
            <div key={f.title} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.75rem' }}>{f.icon}</span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{
        padding: '4rem 2rem', textAlign: 'center',
        margin: '2rem', borderRadius: 'var(--radius-xl)',
        background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-card) 100%)',
        border: '1px solid var(--border)',
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', marginBottom: '1rem' }}>
          Your AI newsroom awaits
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
          Free to start. No credit card required.
        </p>
        <Link to="/signup">
          <button className="btn btn-primary" style={{ fontSize: '1rem', padding: '0.8rem 2.5rem' }}>
            Create your newsroom →
          </button>
        </Link>
      </section>

      {/* ── Footer ── */}
      <footer style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
        NewsMind AI — Built with Groq + NewsAPI + Firebase
      </footer>
    </div>
  );
}
