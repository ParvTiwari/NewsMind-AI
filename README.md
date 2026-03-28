# 🧠 NewsMind AI — Personalized AI-Native News Platform

> An AI that reads, understands, and explains business news just for you.

---

## 👨‍💻 Created By
**Parv Tiwari**

---

## 🏗️ Architecture

```
User → React (Vite) → Express (Node) → NewsAPI → Groq LLM → Firebase Firestore
         :5173            :3000
```

---

## 📁 Project Structure

```
newsmind-ai/
├── backend/
│   ├── src/
│   │   ├── index.js                  ← Express app entry
│   │   ├── routes/
│   │   │   ├── news.routes.js        ← GET /getNews, POST /askNews
│   │   │   └── user.routes.js        ← GET/POST /profile
│   │   ├── controllers/
│   │   │   ├── news.controller.js
│   │   │   └── user.controller.js
│   │   ├── services/
│   │   │   ├── news.service.js       ← NewsAPI + GNews + mock fallback
│   │   │   ├── personalization.service.js ← ranking + filtering
│   │   │   └── profile.store.js      ← Firestore + in-memory fallback
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js    ← Firebase token validation
│   │   │   └── error.middleware.js
│   │   └── config/
│   │       ├── firebase.config.js    ← Admin SDK init
│   │       └── cache.config.js       ← NodeCache instances
│   ├── package.json
│   └── .env.example
│
├── llm/
│   ├── ai.service.js                 ← Groq LLM (enrichment + Q&A)
│   └── promptTemplates.js            ← All prompts centralized
│
└── frontend/
    ├── src/
    │   ├── main.jsx                  ← React entry with BrowserRouter
    │   ├── App.jsx                   ← Route definitions
    │   ├── firebase.js               ← Firebase client SDK
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── LoginPage.jsx         ← Email + Google auth
    │   │   ├── SignupPage.jsx
    │   │   ├── OnboardingPage.jsx    ← Persona + interest selection
    │   │   └── DashboardPage.jsx     ← Feed + Chat
    │   ├── components/
    │   │   ├── NewsCard.jsx          ← With skeleton loader
    │   │   ├── ChatPanel.jsx         ← AI Q&A interface
    │   │   ├── InterestSelector.jsx
    │   │   └── Navbar.jsx
    │   ├── context/
    │   │   ├── AuthContext.jsx       ← Firebase auth state
    │   │   └── UserPrefsContext.jsx  ← Persona + interests (localStorage)
    │   └── services/
    │       └── api.js                ← All API calls, auto-auth headers
    ├── package.json
    └── .env.example
```

---

## ⚡ Quick Start

### 1. Clone and set up

```bash
git clone <repo-url>
cd newsmind-ai
```

### 2. Backend setup

```bash
cd backend
cp .env.example .env
# Fill in your API keys in .env
npm install
npm run dev
# → Server running at http://localhost:3000
```

### 3. Frontend setup

```bash
cd frontend
cp .env.example .env
# Fill in your Firebase web config in .env
npm install
npm run dev
# → App running at http://localhost:5173
```

---

## 🔑 Environment Variables

### Backend `.env`

| Variable | Required | Source |
|---|---|---|
| `NEWS_API_KEY` | Recommended | [newsapi.org](https://newsapi.org/) — free tier |
| `GROQ_API_KEY` | Recommended | [console.groq.com](https://console.groq.com/) — free tier |
| `GROQ_MODEL` | Optional | Default: `llama-3.3-70b-versatile` |
| `FIREBASE_PROJECT_ID` | Optional | Firebase Console → Project Settings |
| `FIREBASE_CLIENT_EMAIL` | Optional | Firebase Console → Service Accounts |
| `FIREBASE_PRIVATE_KEY` | Optional | Firebase Console → Service Accounts |
| `FRONTEND_URL` | Optional | Default: `http://localhost:5173` |

> **Without API keys:** The app works. News falls back to mock articles. AI falls back to static summaries.

### Frontend `.env`

| Variable | Required | Source |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Yes | Firebase Console → Your App → Config |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Same |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Same |
| `VITE_FIREBASE_STORAGE_BUCKET` | Yes | Same |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Yes | Same |
| `VITE_FIREBASE_APP_ID` | Yes | Same |
| `VITE_API_BASE_URL` | Optional | Default: `/api` (uses Vite proxy) |

---

## 🧪 Test Routes

```bash
# Health check
curl http://localhost:3000/health

# Get personalized news
curl "http://localhost:3000/api/getNews?interests=ai,markets&persona=investor"

# Ask the AI a question
curl -X POST http://localhost:3000/api/askNews \
  -H "Content-Type: application/json" \
  -d '{"question": "What is happening in global markets?", "persona": "investor"}'

# Save a user profile
curl -X POST http://localhost:3000/api/profile \
  -H "Content-Type: application/json" \
  -d '{"userId": "user123", "persona": "founder", "interests": ["startups", "ai"]}'

# Get a user profile
curl http://localhost:3000/api/profile/user123
```

---

## 📦 Sample API Response

### `GET /api/getNews?interests=ai,markets&persona=investor`

```json
{
  "userId": "guest",
  "persona": "investor",
  "interests": ["ai", "markets"],
  "totalCandidateArticles": 30,
  "returnedArticles": 8,
  "articles": [
    {
      "id": "techcrunch-0",
      "title": "Global chipmakers expand AI data-center capacity",
      "source": "TechCrunch",
      "publishedAt": "2024-01-15T09:30:00Z",
      "url": "https://...",
      "summary": "• Semiconductor suppliers announced $12B capex expansion for AI workloads\n• Demand driven by hyperscaler cloud buildout across AWS, Azure, GCP",
      "explanation": "This signals that enterprise AI adoption has crossed the chasm — suppliers are committing multi-year capital, not just responding to short-term demand.",
      "whyItMatters": "Long chipmaker supply chains mean this capex locks in multi-year revenue visibility for NVDA, AMD, and TSMC.",
      "relevanceReason": "Matched to: ai, markets",
      "format": "signal",
      "angle": "investor",
      "ranking": {
        "totalScore": 8.2,
        "interestScore": 2,
        "recencyScore": 2.2,
        "matchedInterests": ["ai", "markets"]
      }
    }
  ]
}
```

### `POST /api/askNews`

```json
{
  "answer": "• Fed signaling a pause suggests rate-sensitive sectors (REITs, utilities, growth tech) may see relief rallies\n• Bond markets have priced in 2 cuts by Q3 — equity positioning should reflect this lag\n• Watch credit spreads: if they tighten alongside rate pause, risk-on sentiment is genuine\n• Commodity inflation remains a wildcard — oil above $85 could re-ignite CPI and delay cuts\n• Key risk: stronger-than-expected jobs data could force the Fed to resume hiking",
  "persona": "investor",
  "usedArticles": [
    { "id": "reuters-0", "title": "Fed signals pause...", "source": "Reuters" }
  ]
}
```

---

## ⚡ Performance Optimizations

| Optimization | Implementation |
|---|---|
| **News caching** | `node-cache` with 5-minute TTL — avoids NewsAPI quota hits on every request |
| **LLM caching** | `node-cache` with 15-minute TTL — same article batch → same AI analysis, no duplicate Groq calls |
| **Parallel processing** | `Promise.all` used where independent fetches can run concurrently |
| **Skeleton loaders** | Frontend shows placeholder cards instantly while waiting for API |
| **Vite proxy** | Dev proxy eliminates CORS complexity during development |
| **Rate limiting** | 100 req/15min general, 15 req/min for AI endpoints — protects LLM costs |
| **In-memory fallback** | Works without any API keys — useful for demos |
| **Auth token lazy-attach** | Firebase ID token only fetched when user is logged in, non-blocking |

---

## 🔒 Security

- API keys stored **backend-only** — never exposed to frontend
- `helmet` sets secure HTTP headers
- `cors` restricts to frontend origin only
- Rate limiting on all routes, stricter on AI endpoints
- Firebase Admin SDK validates ID tokens server-side (optional, graceful fallback)
- `.env` files in `.gitignore` — never committed

---

## 🐛 Bugs Fixed from Original Repo

| File | Bug | Fix |
|---|---|---|
| `backend/src/index.js` | Firebase init after `app.listen()`, crashes on missing JSON file | Moved to `config/firebase.config.js`, env-var-based, runs at import time |
| `frontend/src/api/client.js` | `process.env.REACT_APP_*` in Vite project (broken) | Changed to `import.meta.env.VITE_*` |
| `frontend/src/main.jsx` | No `<BrowserRouter>` — routing silently broken | Added to `main.jsx` wrapping `<App>` |
| `frontend/src/App.jsx` | Monolith with no routing — all page components unused | Replaced with proper `<Routes>` using all page components |
| `frontend/src/pages/LoginPage.jsx` | `navigate()` called in render body — infinite re-render | Moved to event handler only |
| `frontend/src/components/ChatPanel.jsx` | `initialQuestion` pre-fills input but never sends | Added `useEffect` to auto-send `seedQuestion` |
| `frontend/src/components/InterestSelector.jsx` | Interest IDs don't match backend `KEYWORD_MAP` | Aligned IDs: `markets, startups, ai, policy, commodities, earnings` |
| `llm/llm.js` | ES Module exports in CommonJS backend context | Refactored to CommonJS in `llm/ai.service.js` |
| `llm/server.js` | Runs its own Express on port 3000 — conflicts with backend | Removed; LLM is now a service module only |
| `backend/services/profileStore.js` | In-memory only — data lost on restart | Added Firestore persistence with in-memory fallback |
