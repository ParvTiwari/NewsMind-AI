const NodeCache = require('node-cache');

// News cached for 5 minutes, auto-delete after TTL
const newsCache = new NodeCache({ stdTTL: 300, checkperiod: 60 });

// LLM enrichment cache — 15 minutes (articles don't change their AI analysis)
const llmCache = new NodeCache({ stdTTL: 900, checkperiod: 120 });

module.exports = { newsCache, llmCache };
