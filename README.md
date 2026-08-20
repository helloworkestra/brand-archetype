# Brand Archetype Finder

A 7-question web app that reveals a person's brand archetype triangle (dominant, secondary, tertiary) from open-ended answers about their everyday life. No forced multiple-choice — a Groq-hosted LLM analyzes the free-text answers, and results are emailed via Resend.

Built with Next.js 15 (App Router) + React 19.

## The 7 questions

Universal, everyday framing — anyone can answer regardless of job, status, or background. See [lib/questions.ts](lib/questions.ts).

## Setup

```bash
npm install
cp .env.example .env.local
# fill in GROQ_API_KEY, RESEND_API_KEY, RESEND_FROM
npm run dev
```

Open http://localhost:3000

### Required environment variables

| Var               | Where to get it                                                        |
| ----------------- | ---------------------------------------------------------------------- |
| `GROQ_API_KEY`    | https://console.groq.com/keys                                          |
| `RESEND_API_KEY`  | https://resend.com/api-keys                                            |
| `RESEND_FROM`     | A verified sender in Resend. `onboarding@resend.dev` works for testing |

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. Import the repo at https://vercel.com/new.
3. In the project's **Settings → Environment Variables**, add the three vars above.
4. Deploy.

## How the analysis works

- User's 7 answers are sent to `/api/analyze`.
- That route calls Groq (`llama-3.3-70b-versatile`) with a system prompt instructing it to tally the 12 Jungian archetypes across all answers combined and return the top 3 as JSON.
- Results are shown on screen and emailed via `/api/send` using Resend.

To swap the model, edit [app/api/analyze/route.ts](app/api/analyze/route.ts).

## File map

- [app/page.tsx](app/page.tsx) — landing page
- [app/quiz/page.tsx](app/quiz/page.tsx) — 7-question form + results view
- [app/api/analyze/route.ts](app/api/analyze/route.ts) — Groq scoring
- [app/api/send/route.ts](app/api/send/route.ts) — Resend email delivery
- [lib/questions.ts](lib/questions.ts) — the 7 questions + archetype list
- [app/globals.css](app/globals.css) — styling
