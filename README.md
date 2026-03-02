# AI Usage Optimizer (Version 1)

Enterprise-grade AI gateway optimized for cost and caching. This repository contains two major parts:

1. **backend** - NestJS API gateway & analytics
2. **frontend** - Next.js dashboard

Version 1 is designed to run on free-tier infrastructure (Railway, Vercel) and cost $0 for the platform. Organizations bring their own API keys (BYOK).

## 🚀 Features (V1)

- Organization management with per-org provider API keys
- Gateway endpoint `/v1/ai/request` with routing, caching, cost tracking
- Heuristic routing engine (token count, keyword-based)
- Redis cache with configurable TTL per org
- PostgreSQL usage logging and budget enforcement
- JWT authentication & org-based access
- Simple React dashboard with cost analytics
- Health and metrics endpoints
- AES encryption for sensitive keys

## 🧱 Architecture

```
Client App
  → AI Usage Optimizer Gateway (/v1/ai/request)
      → Routing Engine
          → Model Provider Service (OpenAI, Anthropic, Gemini)
      → Cache Layer (Redis)
      → Cost Tracker
      → PostgreSQL
```

## 📁 Project structure

```
/backend          # NestJS service
  /src
    /modules
    /common
  Dockerfile
  package.json
  tsconfig.json
  .env.example
/db
  schema.sql
/frontend         # Next.js 14 app (App Router)
  app/
  public/
  package.json
  next.config.ts
  ...
README.md
```

## 🛠 Local setup

1. **Clone repo**
2. Copy and edit config files:
   ```bash
   cp backend/.env.example backend/.env
   # set DATABASE_URL, JWT_SECRET, ENCRYPTION_KEY, REDIS_URL
   ```
3. Start PostgreSQL and Redis (local or free-tier). For quick start use Docker:
   ```bash
   docker run --name pg -e POSTGRES_PASSWORD=pass -p 5432:5432 -d postgres
   docker run --name redis -p 6379:6379 -d redis
   ```
4. Run migrations or apply `backend/db/schema.sql` to the database.
5. Install dependencies:
   ```bash
   cd backend
   npm install
   npm run start:dev
   ```
6. In another terminal, install frontend and start:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

Frontend will be running on `http://localhost:3000` and backend on `http://localhost:3001` (set via env).

## 🧾 Environment Variables

| Name           | Purpose |
|----------------|---------|
| DATABASE_URL   | Postgres connection string |
| JWT_SECRET     | JWT signing secret |
| ENCRYPTION_KEY | 32‑byte AES key for provider keys |
| REDIS_URL      | Redis connection string |

## 📦 Deployment

- **Backend**: deploy to Railway or any Node.js host. `railway up` will read `backend/package.json`.
- **Frontend**: deploy to Vercel (Next.js ready). Use `vercel --prod`.
- Ensure env vars are set in the respective platforms.

## 🔑 API usage

### Authentication

1. Register organization & admin user: `POST /organizations` then `POST /auth/register`.
2. Login to get JWT: `POST /auth/login`.

### Platform API key (optional)

```http
POST /organizations/:id/platform-key
Authorization: Bearer <JWT>
{ "key": "platform-secret" }
```

This value can be used by clients in header `x-org-api-key` when calling `/v1/ai/request` instead of JWT.

### AI Gateway

Use either a JWT obtained via `/auth/login` or a platform key in header `x-org-api-key`.

```http
POST /v1/ai/request
Authorization: Bearer <JWT> 
Content-Type: application/json

{
  "modelPreference": "auto",
  "messages": [{"role":"user","content":"Hello"}],
  "temperature": 0.7
}
```

or with curl:

```bash
curl https://api.yourdomain.com/v1/ai/request \
  -H "x-org-api-key: YOUR_PLATFORM_KEY" \
  -H "Content-Type: application/json" \
  -d '{"modelPreference":"auto","messages":[{"role":"user","content":"Hi"}],"temperature":0.5}'
```

Node client example:
```js
import fetch from 'node-fetch';

async function send() {
  const res = await fetch('https://api.yourdomain.com/v1/ai/request', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      modelPreference: 'auto',
      messages: [{ role: 'user', content: 'Summarize the quarterly report' }],
      temperature: 0.7,
    }),
  });
  const data = await res.json();
  console.log(data);
}
```
The gateway will estimate tokens, route, cache, call org's provider key, log usage, and return API provider response.

## 🧠 Frontend dashboard

The Next.js app includes an example dashboard (`/dashboard`) showing:

- Total cost this month
- Estimated cost without optimizer
- Savings
- Requests per model
- Cache hit ratio
- Token usage graph
- Budget usage

Charts are implemented with Recharts and styled using Tailwind + ShadCN UI.

## 🔐 Security notes

- Provider keys are encrypted using AES‑GCM before storing.
- Keys never appear in logs.
- Rate limiting stubbed (can integrate `@nestjs/throttler`).
- Input validation with class-validator.
- Centralized error handling via Nest filters.

## ⚙️ Free-tier considerations

- Database: Neon, Supabase, Railway free tier.
- Redis: Upstash free plan.
- Hosting: Railway (backend) and Vercel (frontend).
- No paid dependencies; costs are incurred only by user-owned API keys.

## 📈 Next steps

Future versions can add:

- Machine learning classifier for routing
- Vector caching
- SSO and more robust auth
- Infrastructure as code, CI/CD, observability

---

This repository is intentionally lean yet enterprise‑structured, ready to scale when budgets permit.