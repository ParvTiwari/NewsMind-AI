import { useState, useEffect, useRef } from 'react';
import { askNews } from '../services/api';
import { useUserPrefs } from '../context/UserPrefsContext';
import { useAuth } from '../context/AuthContext';

const SUGGESTIONS = [
  'What should I watch in markets this week?',
  'Which AI news matters most for tech investors?',
  'Summarize the biggest macro risk right now.',
  'What funding trends are emerging in startups?',
];

export default function ChatPanel({ seedQuestion }) {
  const { persona } = useUserPrefs();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // When a news card triggers "Ask AI", auto-send the question
  useEffect(() => {
    if (seedQuestion && seedQuestion.trim()) {
      sendMessage(seedQuestion.trim());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedQuestion]);

  const sendMessage = async (text) => {
    const question = text || input.trim();
    if (!question || loading) return;

    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setInput('');
    setLoading(true);

    try {
      const data = await askNews({
        question,
        persona,
        userId: user?.uid,
      });
      setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: `⚠️ ${err.message || 'Something went wrong. Please try again.'}`, isError: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border)', overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)',
        background: 'var(--bg-elevated)' }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700 }}>
          💬 Ask the News
        </h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
          AI answers grounded in today's headlines
        </p>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {messages.length === 0 && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Try asking:
            </p>
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => sendMessage(s)}
                style={{
                  textAlign: 'left', padding: '0.6rem 0.9rem', fontSize: '0.8125rem',
                  color: 'var(--text-secondary)', background: 'var(--bg-elevated)',
                  border: '1px solid var(--border)', borderRadius: 'var(--radius-md)',
                  cursor: 'pointer', transition: 'all 0.15s', lineHeight: 1.4,
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} style={{
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            maxWidth: '92%',
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            background: msg.role === 'user' ? 'var(--accent-dim)' : msg.isError ? 'rgba(248,113,113,0.08)' : 'var(--bg-elevated)',
            border: `1px solid ${msg.role === 'user' ? 'rgba(74,222,128,0.2)' : msg.isError ? 'rgba(248,113,113,0.2)' : 'var(--border)'}`,
          }}>
            <p style={{ fontSize: '0.7rem', fontWeight: 700, fontFamily: 'var(--font-display)',
              color: msg.role === 'user' ? 'var(--accent)' : 'var(--text-muted)',
              textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
              {msg.role === 'user' ? 'You' : '🧠 AI Editor'}
            </p>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.65, color: 'var(--text-primary)',
              whiteSpace: 'pre-wrap' }}>
              {msg.content}
            </p>
          </div>
        ))}

        {loading && (
          <div style={{
            padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)',
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            alignSelf: 'flex-start', display: 'flex', alignItems: 'center', gap: '0.5rem',
          }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'var(--font-display)',
              textTransform: 'uppercase', letterSpacing: '0.05em' }}>🧠 AI Editor</span>
            <span style={{ color: 'var(--accent)', fontSize: '0.875rem', animation: 'pulse 1s infinite' }}>
              Thinking…
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} style={{
        padding: '0.75rem 1rem', borderTop: '1px solid var(--border)',
        display: 'flex', gap: '0.5rem', background: 'var(--bg-elevated)',
      }}>
        <input
          className="input"
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about today's news…"
          disabled={loading}
          style={{ flex: 1, fontSize: '0.875rem', padding: '0.6rem 0.9rem' }}
        />
        <button type="submit" disabled={loading || !input.trim()} className="btn btn-primary"
          style={{ padding: '0.6rem 1rem', fontSize: '0.875rem' }}>
          Send
        </button>
      </form>
    </div>
  );
}
