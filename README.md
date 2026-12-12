# Askwell

An AI support chat widget for any website: add your product info, paste one `<script>` tag, and a bot answers your visitors' questions from it.

**Live:** https://askwell-bice.vercel.app

![The Askwell landing page with its own chat widget open in the corner](docs/images/landing.webp)

## What it does

- **One snippet.** Copy a `<script>` tag from the dashboard and paste it into any site. A chat button appears in the corner.
- **Your docs are the knowledge.** Upload a PDF, Markdown or text file, or paste text.
- **Answers from your docs.** The bot answers visitor questions only from that knowledge, and says so when it doesn't know.
- **Conversations.** Every chat is saved, so you can read what visitors asked.
- **Free and Pro plans.** Pro adds more projects, messages and knowledge, and lets you customize the widget's look. Limits are in [`docs/project.md` §5](docs/project.md#5-plans).

Billing runs in **test mode**: production uses Clerk's development instance, so upgrading to Pro takes a test card and nothing is charged.

## Screenshots

| Dashboard (Light) | Dashboard (Dark) |
|---|---|
| ![A conversation in the dashboard, Light theme: a visitor's questions and the bot's answers](docs/images/dashboard-light.webp) | ![The same conversation in the Dark theme](docs/images/dashboard-dark.webp) |

![A plain web page with the Askwell widget open, answering a visitor's question from the uploaded docs](docs/images/widget-answer.webp)

## Stack

| Layer | Tool |
|---|---|
| App | Next.js (App Router), TypeScript, Tailwind |
| Widget loader | Vanilla TypeScript, bundled to one file by esbuild |
| Auth and billing | Clerk and Clerk Billing |
| Database and files | Supabase Postgres with pgvector, Supabase Storage |
| AI | OpenAI (a chat model and `text-embedding-3-small`) |
| Bot protection and rate limits | Arcjet |
| Analytics | PostHog |
| Hosting | Vercel |

More detail in [`docs/project.md` §3](docs/project.md#3-stack).

## Repo layout

A pnpm workspace.

```
apps/
  web/            # Next.js: landing page, dashboard, /embed (the widget panel), /api
  widget/         # vanilla TS loader, built to dist/widget.js
packages/
  shared/         # the contract: types, API shapes, plan limits
  db/             # generated Supabase types (types.ts) + pglite test helper
supabase/
  migrations/     # SQL migrations (Supabase CLI)
docs/             # project spec, build plan, launch runbook, security review
```

## Getting started

**You need:**

- Node 24
- pnpm 10. The version is pinned in `package.json` (`packageManager`), so `corepack enable` picks it up.
- Your own accounts on Supabase, Clerk, OpenAI, Arcjet and PostHog. Each has a free tier.

**Steps:**

1. Install the dependencies:
   ```bash
   pnpm install
   ```
2. Copy the env template to the web app, where Next.js reads it:
   ```bash
   cp .env.example apps/web/.env.local
   ```
3. Fill in `apps/web/.env.local` (see the table below). It is git-ignored; never commit it.
4. Apply the database migrations in `supabase/migrations` to your Supabase project with the [Supabase CLI](https://supabase.com/docs/guides/local-development/cli/getting-started):
   ```bash
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```
   Your Supabase project must also accept Clerk session tokens (Authentication → Third-Party Auth → Clerk). [`docs/launch.md`](docs/launch.md) walks through this and the Clerk webhook.
5. Start the app on http://localhost:3000:
   ```bash
   pnpm dev
   ```

**Environment variables** (every name in `.env.example`):

| Variable | What it's for | Public or secret |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project's URL | Public |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key. Row-level security protects the data. | Public |
| `SUPABASE_SECRET_KEY` | Supabase secret key for server-only work. It skips row-level security. | Secret |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key | Public |
| `CLERK_SECRET_KEY` | Clerk secret key | Secret |
| `CLERK_WEBHOOK_SIGNING_SECRET` | Verifies the Clerk webhook that keeps each owner's plan in sync | Secret |
| `OPENAI_API_KEY` | Chat answers and embeddings | Secret |
| `ARCJET_KEY` | Rate limits and prompt-injection checks on the widget routes | Secret |
| `NEXT_PUBLIC_POSTHOG_KEY` | PostHog project key | Public |
| `NEXT_PUBLIC_POSTHOG_HOST` | PostHog host (US or EU cloud) | Public |
| `NEXT_PUBLIC_APP_URL` | The app's own URL, used in the install snippet | Public |
| `LANDING_WIDGET_KEY` | The public key of the project that powers the landing page's own widget | Config (a public key, set per environment) |
| `SUPABASE_ACCESS_TOKEN` | Dev tooling only: lets `pnpm db:types` read your project. Export it in your shell. | Secret |
| `SUPABASE_PROJECT_REF` | Dev tooling only: the project `pnpm db:types` reads. Export it in your shell. | Config |

## Commands

| Command | Does |
|---|---|
| `pnpm dev` | Runs the app locally |
| `pnpm typecheck` | Type-checks every package |
| `pnpm lint` | Lints every package |
| `pnpm test` | Runs the Vitest tests (database tests run on pglite, no Supabase needed) |
| `pnpm build` | Builds the widget and the web app |
| `pnpm db:types` | Regenerates `packages/db/types.ts` from your Supabase project |

## Deploying

Askwell deploys to Vercel: a preview for every pull request, production from `main`. The one-time production setup (Supabase project, migrations, Clerk webhook, Vercel variables, promotion and rollback) is in [`docs/launch.md`](docs/launch.md).

## Docs

| File | What's in it |
|---|---|
| [`docs/project.md`](docs/project.md) | What we build: features, data model, API routes, security rules, design |
| [`docs/plan.md`](docs/plan.md) | The build phases, in order |
| [`docs/launch.md`](docs/launch.md) | The production launch runbook |
| [`docs/security-review.md`](docs/security-review.md) | The security review of every rule in `project.md` §9 |
