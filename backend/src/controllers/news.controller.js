const { fetchBusinessNews } = require('../services/news.service');
const { enrichArticlesForPersona, answerNewsQuestion } = require('../../../llm/ai.service');
const { rankAndFilterArticles, normalizeInterest } = require('../services/personalization.service');
const { getProfile } = require('../services/profile.store');

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseInterests(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map(normalizeInterest).filter(Boolean);
  return String(raw).split(',').map(normalizeInterest).filter(Boolean);
}

function safePersona(value) {
  return ['investor', 'founder', 'student'].includes(value) ? value : 'student';
}

// ─── GET /api/getNews ─────────────────────────────────────────────────────────

async function getNews(req, res) {
  const userId = req.query.userId || req.user?.uid || 'guest';
  const profile = await getProfile(userId);

  const persona = safePersona(req.query.persona || profile.persona);
  const interests = parseInterests(req.query.interests) || profile.interests || [];

  // 1. Fetch raw articles (cached at news service level)
  const allArticles = await fetchBusinessNews();

  // 2. Rank and filter by interests + recency
  const ranked = rankAndFilterArticles(allArticles, interests);

  // 3. Enrich top articles with AI (summary, explanation, whyItMatters)
  //    Limit to 12 for the AI call to keep latency low
  const toEnrich = ranked.slice(0, 12);
  const enriched = await enrichArticlesForPersona(toEnrich, persona, interests);

  res.json({
    userId,
    persona,
    interests,
    totalCandidateArticles: allArticles.length,
    returnedArticles: enriched.length,
    articles: enriched,
  });
}

// ─── POST /api/askNews ────────────────────────────────────────────────────────

async function askNews(req, res) {
  const { question, persona: bodyPersona, userId: bodyUserId } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ error: '"question" field is required' });
  }

  const userId = bodyUserId || req.user?.uid || 'guest';
  const profile = await getProfile(userId);
  const persona = safePersona(bodyPersona || profile.persona);
  const interests = profile.interests || [];

  // Fetch + rank articles to use as context for the AI answer
  const allArticles = await fetchBusinessNews();
  const ranked = rankAndFilterArticles(allArticles, interests);
  const context = ranked.slice(0, 6);

  const answer = await answerNewsQuestion(question.trim(), context, persona);

  res.json({
    answer,
    persona,
    usedArticles: context.map((a) => ({ id: a.id, title: a.title, source: a.source })),
  });
}

module.exports = { getNews, askNews };
