/**
 * NewsMind AI Service
 * Uses Groq (llama-3.3-70b-versatile) for fast, high-quality inference.
 * Falls back to static content when no API key is configured.
 * All responses are cached to avoid redundant LLM calls.
 */
const { buildEnrichmentPrompt, buildQAPrompt, getPersonaGuidance } = require('./promptTemplates');
const { llmCache } = require('../backend/src/config/cache.config');

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

function hasGroqKey() {
  return Boolean(process.env.GROQ_API_KEY);
}

// ─── Core LLM caller ────────────────────────────────────────────────────────

async function callGroq(messages, { temperature = 0.3, maxTokens = 1024 } = {}) {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new Error(`Groq API error ${response.status}: ${body}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || '';
}

// ─── JSON extractor ──────────────────────────────────────────────────────────

function extractJSON(raw = '') {
  const trimmed = raw.trim();

  // Try direct parse first
  try {
    return JSON.parse(trimmed);
  } catch (_) {}

  // Strip markdown code fences
  const stripped = trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  try {
    return JSON.parse(stripped);
  } catch (_) {}

  // Extract first { ... } block
  const start = stripped.indexOf('{');
  const end = stripped.lastIndexOf('}');
  if (start !== -1 && end !== -1 && end > start) {
    try {
      return JSON.parse(stripped.slice(start, end + 1));
    } catch (_) {}
  }

  throw new Error('LLM response did not contain valid JSON');
}

// ─── Static fallbacks (used when no API key) ────────────────────────────────

function buildFallbackCard(article, persona) {
  const source = article.source || 'the market';

  const whyMap = {
    investor: `Track this: ${source} may influence sector sentiment and short-term capital flows.`,
    founder: `Strategy signal from ${source} — could affect product positioning or competitive dynamics.`,
    student: `This illustrates how ${source} decisions create ripple effects in business and markets.`,
  };

  const explainMap = {
    investor: `${article.description || article.title}. Watch second-order effects on sector positioning and earnings revisions.`,
    founder: `${article.description || article.title}. This may affect market structure, customer behavior, or competitive moat.`,
    student: `${article.description || article.title}. In simple terms: this can shift prices, jobs, or capital across the sector.`,
  };

  return {
    id: article.id,
    summary: `• ${article.title}\n• ${article.description || 'See full article for details'}`,
    explanation: explainMap[persona] || explainMap.student,
    whyItMatters: whyMap[persona] || whyMap.student,
    relevanceReason: 'General business relevance',
    format: 'brief',
  };
}

// ─── Main: Enrich articles ───────────────────────────────────────────────────

async function enrichArticlesForPersona(articles, persona, interests = []) {
  if (!articles.length) return [];

  const resolvedPersona = ['investor', 'founder', 'student'].includes(persona) ? persona : 'student';

  // Build cache key from article IDs + persona + interests
  const cacheKey = `enrich:${resolvedPersona}:${interests.sort().join(',')}:${articles
    .map((a) => a.id)
    .join(',')}`;

  const cached = llmCache.get(cacheKey);
  if (cached) {
    console.log('[AI] Cache hit for enrichment');
    return cached;
  }

  // No LLM key — return static fallbacks
  if (!hasGroqKey()) {
    console.warn('[AI] No GROQ_API_KEY — returning static fallback cards');
    const result = articles.map((a) => ({
      ...a,
      ...buildFallbackCard(a, resolvedPersona),
      angle: resolvedPersona,
    }));
    llmCache.set(cacheKey, result);
    return result;
  }

  try {
    const prompt = buildEnrichmentPrompt(articles, resolvedPersona, interests);
    const raw = await callGroq(
      [
        {
          role: 'system',
          content:
            'Return valid JSON only. No markdown code fences. No explanation outside the JSON object.',
        },
        { role: 'user', content: prompt },
      ],
      { temperature: 0.2, maxTokens: 2048 }
    );

    const parsed = extractJSON(raw);
    const byId = new Map((parsed.cards || []).map((c) => [c.id, c]));

    const result = articles.map((article) => {
      const card = byId.get(article.id) || buildFallbackCard(article, resolvedPersona);
      return {
        ...article,
        summary: card.summary || article.description || 'No summary available.',
        explanation: card.explanation || '',
        whyItMatters: card.whyItMatters || '',
        relevanceReason: card.relevanceReason || `Tailored for ${resolvedPersona}`,
        format: card.format || 'brief',
        angle: resolvedPersona,
      };
    });

    llmCache.set(cacheKey, result);
    return result;
  } catch (err) {
    console.error('[AI] Enrichment failed, using fallback:', err.message);
    return articles.map((a) => ({
      ...a,
      ...buildFallbackCard(a, resolvedPersona),
      angle: resolvedPersona,
    }));
  }
}

// ─── Main: Answer Q&A ────────────────────────────────────────────────────────

async function answerNewsQuestion(question, contextArticles = [], persona = 'student') {
  const resolvedPersona = ['investor', 'founder', 'student'].includes(persona) ? persona : 'student';

  if (!hasGroqKey()) {
    const headlines = contextArticles
      .slice(0, 3)
      .map((a) => `• ${a.title}`)
      .join('\n');
    return (
      `No AI key configured. Here are the top relevant headlines:\n\n${headlines || 'No articles available.'}` +
      `\n\nAdd your GROQ_API_KEY to get AI-powered answers.`
    );
  }

  try {
    const prompt = buildQAPrompt(question, contextArticles, resolvedPersona);
    return await callGroq([{ role: 'user', content: prompt }], { temperature: 0.35, maxTokens: 800 });
  } catch (err) {
    console.error('[AI] QA failed:', err.message);
    throw new Error('AI service temporarily unavailable. Please try again.');
  }
}

module.exports = { enrichArticlesForPersona, answerNewsQuestion };
