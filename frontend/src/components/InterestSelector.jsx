// Interest IDs MUST match backend's KEYWORD_MAP keys exactly
const ALL_INTERESTS = [
  { id: 'markets',     label: 'Markets',     emoji: '📊' },
  { id: 'startups',    label: 'Startups',    emoji: '🌱' },
  { id: 'ai',          label: 'AI & Tech',   emoji: '🤖' },
  { id: 'policy',      label: 'Policy',      emoji: '🏛️' },
  { id: 'commodities', label: 'Commodities', emoji: '🛢️' },
  { id: 'earnings',    label: 'Earnings',    emoji: '💰' },
];

export default function InterestSelector({ selected, onChange }) {
  const toggle = (id) => {
    onChange(selected.includes(id) ? selected.filter(i => i !== id) : [...selected, id]);
  };

  return (
    <div>
      <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '0.6rem' }}>
        Filter feed:
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {ALL_INTERESTS.map(interest => (
          <button
            key={interest.id}
            type="button"
            onClick={() => toggle(interest.id)}
            className={`chip ${selected.includes(interest.id) ? 'active' : ''}`}
            style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}
          >
            {interest.emoji} {interest.label}
          </button>
        ))}
      </div>
    </div>
  );
}
