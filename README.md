# Career Readiness - AI-Powered Resume Builder

A full-stack resume builder that uses OpenRouter free models to generate professional content, tailor resumes to job descriptions, analyze skill gaps, and recommend role-specific jobs.

---

## Features

- AI content generation with OpenRouter using task-specific free models
- Resume upload and parsing for PDF and DOCX files
- ATS tailoring with keyword optimization and match scoring
- Gap analysis with prioritized recommendations and learning paths
- Role-based job feed for fresher and experienced users
- Live location-aware job listings via Jooble, with Supabase and bundled fallback data
- 12 professional templates
- PDF and DOCX export
- Persistent local state

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| State | Zustand |
| AI | OpenRouter free models (`nvidia/nemotron-3.5-super-vl:free`, `nvidia/nemotron-3-ultra-550b-a55b:free`, `openrouter/free` fallback) |
| Rich Text | Tiptap |
| PDF Export | Puppeteer / jsPDF / html2canvas |
| DOCX Export | docx.js |
| Resume Parsing | pdf-parse + mammoth |
| Backend | Supabase |

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [OpenRouter API key](https://openrouter.ai/settings/keys)

### Installation

```bash
git clone https://github.com/ravivenkateshs1994/resume-builder.git
cd resume-builder
npm install
```

### Environment Setup

Create a `.env.local` file in the root:

```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=nvidia/nemotron-3.5-super-vl:free
FEATURE_PREMIUM_TEMPLATES=off
NEXT_PUBLIC_FEATURE_PREMIUM_TEMPLATES=off
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
OPENROUTER_ATS_MODEL=nvidia/nemotron-3.5-super-vl:free
OPENROUTER_GAP_ANALYSIS_MODEL=nvidia/nemotron-3.5-super-vl:free
OPENROUTER_RESUME_INTELLIGENCE_MODEL=nvidia/nemotron-3.5-super-vl:free
OPENROUTER_CAREER_COPILOT_MODEL=nvidia/nemotron-3.5-super-vl:free
OPENROUTER_ROADMAP_MODEL=nvidia/nemotron-3-ultra-550b-a55b:free
OPENROUTER_INTERVIEW_MODEL=nvidia/nemotron-3-ultra-550b-a55b:free
OPENROUTER_FALLBACK_MODEL=openrouter/free
```

The app now routes ATS analysis, gap analysis, and resume intelligence through DeepSeek V3, general career copilot content through Qwen 3 32B, and falls back to Llama 4 Maverick if the primary request fails. You can still override each role-specific model in `.env.local` if you want to test a different free variant later.

To enable live job listings, add:

```env
JOOBLE_API_KEY=your_jooble_api_key
# Optional
JOOBLE_API_HOST=jooble.org
JOOBLE_DAILY_REQUEST_LIMIT=90
```

Each Jooble country domain needs its own key: a key from `jooble.org` only returns US listings. For another country, register on that domain (for example `in.jooble.org`) and set `JOOBLE_API_HOST` to match. The free plan allows 100 requests per day per key, so results are cached for 15 minutes and requests stop at the daily limit (or after a 429 until midnight UTC).

When configured, the job feed searches Jooble by keyword and location, then merges those live listings with your database and bundled fallback jobs. Jooble listings should be acknowledged in the UI where they are displayed.

### Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx
│   ├── create/page.tsx
│   ├── jobs/page.tsx
│   ├── gap-analysis/page.tsx
│   └── api/
│       ├── generate/route.ts
│       ├── tailor/route.ts
│       ├── parse/route.ts
│       ├── gap-analysis/route.ts
│       └── jobs/
│           ├── recommendations/route.ts
│           ├── saved/route.ts
│           └── track/route.ts
├── components/
│   ├── steps/
│   ├── templates/
│   └── jobs/
├── data/
├── lib/
│   ├── openai.ts
│   ├── candidate-profile.ts
│   ├── job-feed.ts
│   └── job-matching.ts
├── store/
└── types/
```

---

## Database

The Supabase schema includes:

- `profiles` for user metadata and career stage
- `user_resumes` for saved resume snapshots
- `user_analysis` for saved job analysis results
- `job_listings` for job feed records
- `saved_jobs` for saved job cards
- `job_interactions` for job clicks and tailoring events

Run the migrations in `supabase/migrations/` to keep your database aligned.

---

## Notes

- Freshers see internships, apprenticeships, and entry-level roles first.
- Experienced users see full-time roles ranked by skill, experience, title, and location fit.
- The job feed can use Jooble live listings first, then database-backed listings, and finally the bundled seed listings as a fallback.
- Job location auto-fill tries browser geolocation first, reverse-geocodes the coordinates, and falls back to an approximate IP-based lookup if needed.
