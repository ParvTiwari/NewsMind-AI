/**
 * Personalization Service
 * Ranks and filters articles based on user interests and recency.
 * Keyword map must match the interest options shown in the frontend.
 */

// Maps each interest chip label (lowercase) → keywords to search in articles
const KEYWORD_MAP = {
  markets: ['market', 'stocks', 'equity', 'indices', 'trading', 'wall street', 's&p', 'nasdaq', 'dow', 'shares'],
  startups: ['startup', 'funding', 'series a', 'series b', 'series c', 'vc', 'venture', 'founder', 'seed round'],
  ai: ['ai', 'artificial intelligence', 'llm', 'machine learning', 'chip', 'semiconductor', 'model', 'openai', 'google deepmind', 'generative'],
  policy: ['policy', 'regulation', 'government', 'fed', 'federal reserve', 'central bank', 'law', 'legislation', 'tariff', 'sanctions'],
  commodities: ['oil', 'gas', 'gold', 'silver', 'commodity', 'metals', 'energy', 'opec', 'crude', 'copper'],
  earnings: ['earnings', 'quarterly', 'revenue', 'profit', 'guidance', 'eps', 'beats', 'misses', 'margin', 'forecast'],
};

function normalizeInterest(value = '') {
  return value.trim().toLowerCase();
}

function extractArticleText(article) {
  return [article.title, article.description, article.content, article.source]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

function computeInterestScore(article, interests = []) {
  if (!interests.length) return { score: 0, reasons: [] };

  const text = extractArticleText(article);
  const normalized = interests.map(normalizeInterest);

  let matches = 0;
  const reasons = [];

  for (const interest of normalized) {
    const keywords = KEYWORD_MAP[interest] || [interest];
    const hit = keywords.some((kw) => text.includes(kw));
    if (hit) {
      matches += 1;
      reasons.push(interest);
    }
  }

  return { score: matches, reasons };
}

function computeRecencyBoost(publishedAt) {
  if (!publishedAt) return 0;
  const ageHours = (Date.now() - new Date(publishedAt).getTime()) / (1000 * 60 * 60);
  if (Number.isNaN(ageHours) || ageHours < 0) return 0;
  if (ageHours < 2)  return 3;
  if (ageHours < 6)  return 2;
  if (ageHours < 12) return 1.2;
  if (ageHours < 24) return 0.8;
  if (ageHours < 48) return 0.3;
  return 0;
}

/**
 * Rank and filter articles by interest relevance + recency.
 * Returns up to 20 articles sorted by composite score.
 * If no interests provided, returns all articles sorted by recency.
 */
function rankAndFilterArticles(articles = [], interests = []) {
  const hasInterests = interests.length > 0;

  const scored = articles.map((article) => {
    const { score: interestScore, reasons } = computeInterestScore(article, interests);
    const recencyScore = computeRecencyBoost(article.publishedAt);
    const totalScore = interestScore * 3 + recencyScore;

    return {
      ...article,
      ranking: {
        totalScore: parseFloat(totalScore.toFixed(2)),
        interestScore,
        recencyScore: parseFloat(recencyScore.toFixed(2)),
        matchedInterests: reasons,
      },
    };
  });

  // With interests: only show matched articles. Without interests: show all.
  const filtered = hasInterests
    ? scored.filter((a) => a.ranking.interestScore > 0)
    : scored;

  // Sort by score descending, take top 20
  return filtered
    .sort((a, b) => b.ranking.totalScore - a.ranking.totalScore)
    .slice(0, 20);
}

module.exports = { rankAndFilterArticles, normalizeInterest };
