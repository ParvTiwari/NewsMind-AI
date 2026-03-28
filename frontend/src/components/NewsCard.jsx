import { useState } from 'react';

const FORMAT_BADGE = {
  signal:   { label: 'Signal',   cls: 'badge-amber' },
  explainer:{ label: 'Explainer',cls: 'badge-blue'  },
  brief:    { label: 'Brief',    cls: 'badge-gray'  },
};

// ── Skeleton card shown during loading ────────────────────────────────────────
export function NewsCardSkeleton() {
  return (
    <div style={{
      background: 'var(--bg-surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)', padding: '1.25rem',
      display: 'flex', flexDirection: 'column', gap: '0.75rem',
    }}>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <div className="skeleton" style={{ width: 60, height: 20 }} />
        <div className="skeleton" style={{ width: 80, height: 20, marginLeft: 'auto' }} />
      </div>
      <div className="skeleton" style={{ height: 22, width: '90%' }} />
      <div className="skeleton" style={{ height: 16, width: '70%' }} />
      <div className="skeleton" style={{ height: 60, borderRadius: 'var(--radius-md)' }} />
      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
        <div className="skeleton" style={{ height: 32, width: 110 }} />
        <div className="skeleton" style={{ height: 32, width: 90 }} />
      </div>
    </div>
  );
}

// ── Main card ─────────────────────────────────────────────────────────────────
export default function NewsCard({ article, onAsk }) {
  const [expanded, setExpanded] = useState(false);

  const fmt = FORMAT_BADGE[article.format] || FORMAT_BADGE.brief;
  const age = article.publishedAt
    ? formatAge(new Date(article.publishedAt))
    : '';

  // Render bullet summary lines as individual items
  const summaryLines = (article.summary || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  return (
    <article style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      padding: '1.25rem',
      display: 'flex', flexDirection: 'column', gap: '0.75rem',
      transition: 'border-color 0.15s, transform 0.15s',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hover)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = ''; }}
    >
      {/* Meta row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
        <span className={`badge ${fmt.cls}`}>{fmt.label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{article.source}</span>
          {age && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>· {age}</span>}
        </div>
      </div>

      {/* Title */}
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', lineHeight: 1.35, color: 'var(--text-primary)' }}>
        {article.title}
      </h3>

      {/* AI Summary */}
      {summaryLines.length > 0 && (
        <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          {summaryLines.map((line, i) => (
            <li key={i} style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.5,
              paddingLeft: line.startsWith('•') ? 0 : '0.5rem' }}>
              {line.startsWith('•') ? line : `• ${line}`}
            </li>
          ))}
        </ul>
      )}

      {/* Why it matters */}
      {article.whyItMatters && (
        <div style={{
          borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem',
          background: 'var(--accent-dim)', border: '1px solid rgba(74,222,128,0.15)',
        }}>
          <p style={{ fontSize: '0.7rem', fontFamily: 'var(--font-display)', fontWeight: 700,
            color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.3rem' }}>
            Why it matters
          </p>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
            {article.whyItMatters}
          </p>
        </div>
      )}

      {/* Explanation (expandable) */}
      {article.explanation && (
        <div>
          <button onClick={() => setExpanded(v => !v)}
            style={{ fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer',
              background: 'none', border: 'none', padding: 0, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            {expanded ? '▲ Less detail' : '▼ More context'}
          </button>
          {expanded && (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6,
              marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              {article.explanation}
            </p>
          )}
        </div>
      )}

      {/* Relevance tag */}
      {article.relevanceReason && (
        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
          {article.relevanceReason}
        </p>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
        <button className="btn btn-ghost"
          onClick={() => onAsk && onAsk(article)}
          style={{ fontSize: '0.8rem' }}>
          💬 Ask AI
        </button>
        {article.url && (
          <a href={article.url} target="_blank" rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            className="btn btn-ghost">
            ↗ Read source
          </a>
        )}
      </div>
    </article>
  );
}

function formatAge(date) {
  const diffMs = Date.now() - date.getTime();
  const diffM = Math.floor(diffMs / 60000);
  if (diffM < 1)  return 'just now';
  if (diffM < 60) return `${diffM}m ago`;
  const diffH = Math.floor(diffM / 60);
  if (diffH < 24) return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}
