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

- **Email mode**: `?mode=email&company=Acme&industry=legal&state=CA&size=45&role=generalist&name=Dana&linkedin_url=https://linkedin.com/in/dana`
  Pre-fills from URL params. When `size` (headcount) is present, the result
  computes and shows instantly on load, no form, no button press. If `name`
  and/or `company` are present, the result page greets accurately ("Hi Dana,
  here is Acme's number"); if absent, no greeting renders, ever. `size` alone
  is the minimum bar for the instant reveal; without it, the tool degrades to
  the pre-filled form. `linkedin_url` is pass-through logging only, the tool
  never scrapes it.
- **Paid mode**: `?mode=paid` or no params at all. Fully self-contained,
  single email gate at the full result.

## Events

Every load and completion fires a webhook event (see Environment variables
below for where they go) and, if the pixel flag is on, a matching pixel
event:

- `calculator_viewed`: fires once on load, in both channel modes, with
  whatever identifying params are present. Never gated behind email capture,
  a click alone is an interest signal.
- `calculator_completed`: fires when the visitor reaches the full result
  (instantly in auto-run email mode, or after the email gate in paid mode).
- `breakdown_requested`: fires when the visitor uses the secondary "email me
  this breakdown" CTA on the result page.

## Local preview / QA mode

Visit `/preview` for a menu of seeded scenarios covering both channel modes,
edge-case headcounts, multi-state, and the honest in-house-favored verdict
branch. This lets you QA the full tool end to end without sending real
traffic or a live webhook.

## Environment variables

Copy `.env.example` to `.env.local` and fill in real values before deploying:

- `NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL`: n8n (or equivalent) endpoint that
  receives the `calculator_viewed`, `calculator_completed`, and
  `breakdown_requested` events. Leave blank locally, each webhook call is
  skipped (logged to console instead) if unset.
- `NEXT_PUBLIC_ENABLE_PIXEL`: `"true"` to enable retargeting pixels. Defaults
  to off in code, but the intended production setting is on, pixel every
  clicker (cold and paid) for cheap retargeting. To turn it on: set this to
  `"true"` and set `NEXT_PUBLIC_META_PIXEL_ID` to a real Meta pixel ID in the
  Vercel project's environment variables, then redeploy.
- `NEXT_PUBLIC_META_PIXEL_ID`: the Meta pixel ID. Only read when the flag
  above is `"true"`. Fires a standard PageView on load and a custom
  `CalculatorViewed` / `CalculatorCompleted` event at load and full result.
- `NEXT_PUBLIC_GOOGLE_ADS_ID` / `NEXT_PUBLIC_LINKEDIN_PARTNER_ID`: optional,
  clean hooks for Google Ads and LinkedIn Insight Tag. Each base script and
  event only fires once its own ID is set, independent of the other two. Not
  currently in use, set either if BTC starts running Google or LinkedIn ads.

## Deployment

Deploys on Vercel like the rest of the BTC/Frank stack. Set the environment
variables above in the Vercel project settings before going live.
