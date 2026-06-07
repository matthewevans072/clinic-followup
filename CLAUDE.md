# CLAUDE.md

> This file gives Claude Code persistent context about the project. It reads this on every session automatically. Keep it in the project root.

## Project Overview

**Name:** clinic-followup
**Purpose:** An AI-powered patient follow-up and review-request automation system for a hyperbaric oxygen therapy (HBOT) clinic.

The system automates a 5-step email sequence sent to patients after their sessions, with AI-personalized content, sentiment routing (positive replies → review request, negative → human follow-up), and a lightweight admin dashboard to monitor patients and sequences.

## Tech Stack (decided — do not change without asking)

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Database:** Supabase (PostgreSQL)
- **Auth:** Supabase Auth (email/password for admin login)
- **AI:** Anthropic API using `claude-sonnet-4-5` model via `@anthropic-ai/sdk`
- **Email delivery:** Resend (`resend` npm package)
- **Styling:** Tailwind CSS + shadcn/ui components
- **Scheduling:** Vercel Cron Jobs (configured in `vercel.json`)
- **Deployment target:** Vercel

## User Context

The user (project owner) describes themselves as having **some technical experience but will need guidance**. This means:

- Explain what you're doing in plain English before each major step
- After running commands, briefly describe what just happened
- When asking the user to do something manually (e.g., paste a key, run a SQL migration), give exact step-by-step instructions
- Avoid assuming knowledge of advanced patterns — favor readable code over clever code
- When errors come up, explain the cause, not just the fix

## Data Model

### `patients` table
- `id` (uuid, primary key)
- `first_name` (text)
- `last_name` (text)
- `email` (text, unique)
- `phone` (text, nullable)
- `consent_email` (boolean, default false)
- `consent_sms` (boolean, default false)
- `first_session_date` (timestamp)
- `last_session_date` (timestamp)
- `total_sessions` (integer, default 1)
- `sequence_status` (enum: 'active' | 'paused' | 'completed' | 'flagged')
- `sentiment_score` (text: 'positive' | 'neutral' | 'negative' | null)
- `created_at` (timestamp, default now())
- `updated_at` (timestamp, default now())

### `email_templates` table
- `id` (uuid)
- `name` (text)
- `step` (integer — 1 through 5 for the sequence)
- `days_after_session` (integer)
- `subject_prompt` (text — used to generate subject via Claude)
- `body_prompt` (text — used to generate body via Claude)
- `created_at` (timestamp)

### `emails_sent` table
- `id` (uuid)
- `patient_id` (uuid, foreign key → patients)
- `template_id` (uuid, foreign key → email_templates)
- `subject` (text)
- `body` (text)
- `sent_at` (timestamp)
- `opened` (boolean, default false)
- `clicked` (boolean, default false)
- `replied` (boolean, default false)
- `reply_content` (text, nullable)

### `events` table (for audit log)
- `id` (uuid)
- `patient_id` (uuid)
- `type` (text — e.g. 'sequence_started', 'email_sent', 'reply_received', 'flagged_negative')
- `metadata` (jsonb)
- `created_at` (timestamp)

## Email Sequence

| Step | Day | Purpose | AI Behavior |
|------|-----|---------|-------------|
| 1 | Day 1 | Warm thank-you | Personalize by name + session type |
| 2 | Day 3 | Soft check-in | Ask how they're feeling; route by reply sentiment |
| 3 | Day 5 | Google review request | Only sent if Day 2 was positive/no-reply |
| 4 | Day 14 | Referral nudge | Include unique referral code |
| 5 | Day 30 | Re-engagement | If no rebook detected, send educational + booking CTA |

## Compliance Rules (important)

- All emails must include an **unsubscribe link** in the footer
- Never include diagnostic or treatment-specific health info in marketing emails (HIPAA-safe)
- Only send to patients where `consent_email = true`
- Honor opt-outs immediately — pause sequence when patient unsubscribes

## Coding Conventions

- Use TypeScript strict mode
- Server actions where possible (App Router style)
- Place reusable functions in `/lib`
- Place UI components in `/components`
- Place API routes in `/app/api/[route]/route.ts`
- Environment variables loaded from `.env.local` (never commit this file)

## Environment Variables Required

```
ANTHROPIC_API_KEY=
RESEND_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
CRON_SECRET=          # generate a random string for cron auth
FROM_EMAIL=           # e.g., onboarding@resend.dev for dev, hello@yourclinic.com for prod
```

## What to Build First (Phase 1)

1. Next.js + TypeScript + Tailwind scaffold
2. Supabase client setup (`/lib/supabase.ts`)
3. Database migrations (SQL file the user runs in Supabase SQL Editor)
4. `.env.local.example` template
5. Basic admin login page
6. Patients list page (read-only for now)
7. "Add patient" form

Stop after Phase 1 and let the user verify before moving to AI/email features.

## What NOT to do

- Don't add features the user didn't ask for
- Don't switch frameworks or major dependencies without confirming
- Don't write code that depends on services the user hasn't set up yet
- Don't skip explanations — guide the user through each step

---

When in doubt, ask the user.