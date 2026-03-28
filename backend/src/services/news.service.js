/**
 * News Service
 * Fetches business news from NewsAPI with GNews fallback and mock data safety net.
 * Results are cached for 5 minutes to avoid hammering API quotas.
 */
const NewsAPI = require('newsapi');
const { newsCache } = require('../config/cache.config');

const CACHE_KEY = 'business_news';

const newsapi = process.env.NEWS_API_KEY ? new NewsAPI(process.env.NEWS_API_KEY) : null;

// ─── Mock articles (used when no API keys are present) ───────────────────────
const MOCK_ARTICLES = [
  {
    id: 'mock-1',
    title: 'Global chipmakers expand AI data-center capacity amid enterprise demand surge',
    description:
      'Semiconductor suppliers announced fresh capital expenditure plans targeting enterprise AI workloads as cloud demand accelerates.',
    url: 'https://example.com/chips-ai-capacity',
    source: 'Market Wire',
    publishedAt: new Date().toISOString(),
    imageUrl: '',
    content: 'Chipmakers are accelerating expansion as cloud demand rises significantly quarter-over-quarter.',
  },
  {
    id: 'mock-2',
    title: 'Fintech startup raises $120M Series B to scale SME lending platform',
    description:
      'The round highlights renewed venture interest in profitability-focused fintech models with strong unit economics.',
    url: 'https://example.com/fintech-series-b',
    source: 'Startup Desk',
    publishedAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    imageUrl: '',
    content: 'Investors cited underwriting quality and historically low default rates as key strengths.',
  },
  {
    id: 'mock-3',
    title: 'Oil prices slip 2% as supply outlook improves across OPEC+ producers',
    description:
      'Energy markets reacted to revised supply projections and easing logistics bottlenecks in major producer regions.',
    url: 'https://example.com/oil-supply-outlook',
    source: 'Commodities Daily',
    publishedAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    imageUrl: '',
    content: 'Analysts expect reduced volatility if inventories continue normalizing through Q4.',
  },
  {
    id: 'mock-4',
    title: 'Fed signals pause in rate hikes as inflation data cools for third consecutive month',
    description:
      'Federal Reserve officials signaled a potential pause in tightening as CPI data came in below expectations.',
    url: 'https://example.com/fed-rate-pause',
    source: 'Policy Brief',
    publishedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    imageUrl: '',
    content: 'Markets rallied on the news with the S&P 500 gaining 1.4% in early trading.',
  },
  {
    id: 'mock-5',
    title: 'Indian SaaS sector sees record $4.2B in investments — Q3 report',
    description:
      'A new report highlights accelerating enterprise software adoption in India with improving profitability metrics.',
    url: 'https://example.com/india-saas-q3',
    source: 'TechEconomy India',
    publishedAt: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
    imageUrl: '',
    content: 'Global investors are increasing India allocations as local SaaS companies approach IPO readiness.',
  },
];

// ─── Article normalizer ───────────────────────────────────────────────────────
function normalizeArticle(raw, idx) {
  const sourceName =
    typeof raw.source === 'string' ? raw.source : raw.source?.name || 'Unknown source';

  return {
    id: `${sourceName.replace(/\s+/g, '-').toLowerCase()}-${idx}`,
    title: raw.title || 'Untitled',
    description: raw.description || null,
    url: raw.url || null,
    source: sourceName,
    publishedAt: raw.publishedAt || null,
    imageUrl: raw.urlToImage || raw.image || null,
    content: raw.content || null,
  };
}

// ─── NewsAPI fetcher ──────────────────────────────────────────────────────────
async function fetchFromNewsAPI() {
  const res = await newsapi.v2.topHeadlines({
    category: 'business',
    language: 'en',
    country: 'us',
    pageSize: 30,
  });

  if (res.status !== 'ok') {
    throw new Error(`NewsAPI returned status: ${res.status}`);
  }

  return (res.articles || [])
    .filter((a) => a.title && a.title !== '[Removed]')
    .map(normalizeArticle);
}

// ─── GNews fallback ───────────────────────────────────────────────────────────
async function fetchFromGNews() {
  if (!process.env.GNEWS_API_KEY) throw new Error('No GNews key');

  const url = new URL('https://gnews.io/api/v4/top-headlines');
  url.searchParams.set('token', process.env.GNEWS_API_KEY);
  url.searchParams.set('topic', 'business');
  url.searchParams.set('lang', 'en');
  url.searchParams.set('max', '30');

  const response = await fetch(url.toString());
  if (!response.ok) throw new Error(`GNews error ${response.status}`);

  const body = await response.json();
  return (body.articles || []).map(normalizeArticle);
}

// ─── Main fetch function ──────────────────────────────────────────────────────
async function fetchBusinessNews() {
  // Check cache first
  const cached = newsCache.get(CACHE_KEY);
  if (cached) {
    console.log('[News] Cache hit — returning cached articles');
    return cached;
  }

  let articles = null;

  if (newsapi) {
    try {
      articles = await fetchFromNewsAPI();
      console.log(`[News] Fetched ${articles.length} articles from NewsAPI`);
    } catch (err) {
      console.warn('[News] NewsAPI failed:', err.message);
    }
  }

  if (!articles && process.env.GNEWS_API_KEY) {
    try {
      articles = await fetchFromGNews();
      console.log(`[News] Fetched ${articles.length} articles from GNews`);
    } catch (err) {
      console.warn('[News] GNews failed:', err.message);
    }
  }

  if (!articles) {
    console.warn('[News] All APIs failed or unconfigured — returning mock articles');
    articles = MOCK_ARTICLES;
  }

  newsCache.set(CACHE_KEY, articles);
  return articles;
}

module.exports = { fetchBusinessNews };
