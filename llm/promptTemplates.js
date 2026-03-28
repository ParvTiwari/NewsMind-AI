/**
 * NewsMind AI — Prompt Templates
 * All prompts return structured, actionable output.
 * No hallucination: models are instructed to work only from provided context.
 */

const PERSONA_GUIDANCE = {
  investor:
    'You are advising a professional investor. Focus on market impact, risk/reward, earnings signals, sector rotation, and near-term portfolio implications.',
  founder:
    'You are advising a startup founder. Focus on competitive dynamics, GTM shifts, funding signals, product strategy, and operational implications.',
  student:
    'You are teaching a business student. Use plain language, define jargon, draw analogies, and explain why this matters in the real economy.',
};

function getPersonaGuidance(persona) {
  return PERSONA_GUIDANCE[persona] || PERSONA_GUIDANCE.student;
}

/**
 * Prompt for enriching a batch of articles with summary, explanation, whyItMatters.
 * Returns strict JSON — no prose outside JSON.
 */
function buildEnrichmentPrompt(articles, persona, interests) {
  const guidance = getPersonaGuidance(persona);
  const interestList = interests.length ? interests.join(', ') : 'general business news';

  return `You are an AI newsroom editor. Return ONLY valid JSON with this exact schema — no markdown, no explanation, no code fences.

SCHEMA:
{
  "cards": [
    {
      "id": "<article id string>",
      "summary": "<2 short bullet points starting with •, covering core facts>",
      "explanation": "<1-2 sentences of context: why this happened and what it signals>",
      "whyItMatters": "<1 punchy sentence on the concrete implication for the reader>",
      "relevanceReason": "<short phrase matching this article to the reader's interests>",
      "format": "signal|explainer|brief"
    }
  ]
}

READER PROFILE:
- Persona: ${persona}
- Guidance: ${guidance}
- Interests: ${interestList}

ARTICLES (work ONLY from these facts — do not hallucinate):
${JSON.stringify(
  articles.map(({ id, title, description, source, publishedAt }) => ({
    id,
    title,
    description: description || '',
    source,
    publishedAt,
  }))
)}

Return the JSON object now.`;
}

/**
 * Prompt for the Q&A chat endpoint.
 * Returns bullet-point answer grounded in provided articles.
 */
function buildQAPrompt(question, articles, persona) {
  const guidance = getPersonaGuidance(persona);
  const context = articles
    .slice(0, 6)
    .map((a, i) => `${i + 1}. [${a.source}] ${a.title}: ${a.description || '(no description)'}`)
    .join('\n');

  return `You are a personalized business news analyst.

READER PERSONA: ${persona}
PERSONA GUIDANCE: ${guidance}

QUESTION: ${question}

TODAY'S NEWS CONTEXT (answer ONLY from these articles — do not fabricate facts):
${context}

Answer in 4-6 concise bullet points (starting with •). Each bullet should be a concrete, actionable insight. If the context does not contain enough information to answer, say so clearly and do not speculate.`;
}

module.exports = {
  buildEnrichmentPrompt,
  buildQAPrompt,
  getPersonaGuidance,
  PERSONA_GUIDANCE,
};
