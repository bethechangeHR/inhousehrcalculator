# BTC In-House HR Cost Calculator

A lead-generation web tool for Be the Change HR. Shows a small or mid-sized
business owner the true, fully-loaded annual cost of hiring one in-house HR
person, then makes the honest, qualitative case for outsourced boutique HR
coverage. No BTC pricing ever appears in this tool. See `CLAUDE.md` for the
full mission, rules, and architecture, and `VERIFICATION.md` / `REVIEW.md`
for the pre-launch evidence and sign-off gates.

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS, Vitest for unit tests,
deployable on Vercel.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no query params the tool defaults to paid
mode (anonymous, self-contained).

## Running tests

```bash
npm test        # single run
npm run test:watch
```

## Typecheck, lint, format

```bash
npm run typecheck
npm run lint
npm run format:check
```

## Channel modes

- **Email mode**: `?mode=email&company=Acme&industry=legal&state=CA&size=45&role=generalist`
  Pre-fills from URL params, shows a preliminary result instantly, ungated.
- **Paid mode**: `?mode=paid` or no params at all. Fully self-contained,
  single email gate at the full result.

## Local preview / QA mode

Visit `/preview` for a menu of seeded scenarios covering both channel modes,
edge-case headcounts, multi-state, and the honest in-house-favored verdict
branch. This lets you QA the full tool end to end without sending real
traffic or a live webhook.

## Environment variables

Copy `.env.example` to `.env.local` and fill in real values before deploying:

- `NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL`: n8n (or equivalent) endpoint that
  receives the `calculator_completed` event. Leave blank locally, the
  webhook call is skipped (logged to console instead) if unset.
- `NEXT_PUBLIC_ENABLE_PIXEL`: `"true"` to enable the Meta pixel hook. Defaults
  to off.
- `NEXT_PUBLIC_META_PIXEL_ID`: only read when the flag above is `"true"`.

## Deployment

Deploys on Vercel like the rest of the BTC/Frank stack. Set the environment
variables above in the Vercel project settings before going live.
