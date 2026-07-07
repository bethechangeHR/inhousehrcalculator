# BTC In-House HR Cost Calculator, Project Instructions

## Mission

Show a small or mid-sized business owner the true, fully-loaded annual cost of
hiring one in-house HR person, then make the honest, qualitative case that
outsourced boutique HR coverage is more cost-effective and more capable. This
is a lead magnet for two channels (cold email and paid ads) that books a
discovery call. The point is never "cheaper." It is: for roughly what one
mid-level HR hire costs fully loaded, a business gets a boutique squad with
15-plus years of experience each, cross-checking each other, covering
compliance, strategy, recruiting, training, and crises, with no single point
of failure, no turnover risk, and no payroll-tax or co-employment liability.
One hire is one person's knowledge that walks out the door if they quit. The
boutique is a team that never does. The size of the in-house number plus this
capability-and-risk contrast carries the argument. The tailored comparison is
the reason to book a call, it is never a thing the tool reveals.

## Absolute rules, non-negotiable

1. No BTC pricing anywhere, ever. No tiers, fees, dollar figures, ranges, or
   any numeric "same or less than a hire" claim about BTC, anywhere in code,
   UI copy, or comments. Pricing is discussed only live, on a call with an HR
   Pro. If unsure whether something counts as pricing, leave it out.
2. No em dashes or en dashes anywhere. Not in code comments, UI copy, HTML
   entities. Use commas, periods, or rewrite the sentence. Grep before every
   commit that touches copy.
3. Never invent a BTC number, service, competitor, or stat. Every BTC fact
   traces to a named source file, cited in a comment where it is used.
4. Every external (non-BTC) number traces to a cited, dated source in
   `data/assumptions.ts`. CONFIRMED vs ESTIMATE vs UNVERIFIED is encoded in
   code, not just documentation, and never silently presented as equally
   solid.
5. The tool must be able to honestly recommend an in-house hire when the
   inputs genuinely favor it. It is not rigged to always conclude "outsource."
6. Not legal or tax advice. Say so visibly. Never state which laws apply to a
   specific company as settled fact, only general, state-aware risk areas
   that route to a consult.
7. Assume the first version of any calculation is wrong. Re-derive it
   independently a second time and reconcile before moving on.
8. Not done until VERIFICATION.md is complete with real evidence.

## Architecture

- `lib/engine/`: pure, UI-free, unit-tested TypeScript calculation engine.
  Inputs in, structured result out. No React, no DOM, no network. Computes
  the in-house cost only. Never computes, stores, or returns any BTC price.
- `data/assumptions.ts`: every external (non-BTC) constant, each with a
  source citation and a `lastVerified` date. Single source of truth. The
  engine imports from here, never inlines a number. No BTC pricing lives
  anywhere in this file or the codebase.
- `lib/recommendation/`: pure, tested, differentiation-and-verdict logic.
  Takes the engine result plus user context, returns a recommendation object.
  No BTC price anywhere in this module.
- `components/`: presentation only, renders what engine/recommendation
  return.
- `app/`: Next.js routes, the two channel entry modes.
- `channels/`: thin adapters for email vs paid mode (pre-fill, gating, event
  firing). Engine and recommendation logic are identical across channels,
  only capture and delivery differ.

## Brand tokens (orange is NOT a brand color, do not use it anywhere)

```css
:root {
  --btc-teal: #17aa96;
  --btc-gray: #676766;
  --btc-white: #ffffff;
  --btc-gold: #c2a268;
}
```

Risk and urgency emphasis is carried by deep-teal shades, font weight, and
iconography, NOT by a new hue. Font: Inter.

## Voice

Warm, knowledgeable, direct, a little urgent on risk points. Banned words:
navigate, clarity, high-touch, values-driven, thoughtful, meaningful,
empower, journey, holistic, elevate, impactful, foster. No em or en dashes.

## The two channel modes

- Email mode (`?mode=email&company=&industry=&state=&size=&role=`): arrives
  from a cold email that already knows firmographics. Pre-fill from URL
  params, show a preliminary result instantly on load, ungated. Email/phone
  captured later, at the higher-intent step.
- Paid mode (`?mode=paid`, default for any anonymous visitor with no
  firmographic params): fully self-contained, single light email gate at the
  full-result reveal. Fires a speed-to-lead webhook on completion.
- Both post a `calculator_completed` event to a configurable webhook URL read
  from an environment variable. Never hardcoded.
- Feature-flagged pixel hook, OFF by default, only fires when
  `NEXT_PUBLIC_ENABLE_PIXEL=true`. Never hardwired pixel IDs.
- Booking CTA everywhere: https://meetings.hubspot.com/bethechangehr/discoverycall
- `/preview` route with seeded scenarios for local QA in every channel
  configuration.

## Definition of done (the gate)

See `VERIFICATION.md` for the full evidence-backed checklist: test output,
two hand-reconciled scenarios, source mapping table, em/en dash grep, honest
in-house verdict proof, both channel modes exercised, mobile/a11y spot check,
BTC-pricing scan, lint/typecheck/format output. See `REVIEW.md` for the
human sign-off checklist before public launch.

## Sources

- `D:/claude/_PROJECTS/clients/BTC/strategy/btc-source-of-truth.md`
- `D:/claude/_PROJECTS/clients/BTC/knowledge-base/btc-kb-client-facing.md`
- `D:/claude/_PROJECTS/clients/BTC/knowledge-base/btc-kb-internal-strategy.md`
- `D:/claude/_PROJECTS/clients/BTC/knowledge-base/btc-kb-lead-magnets.md`
- `D:/claude/_PROJECTS/clients/BTC/brand-and-voice/btc-brand-kit.md`
- External data: Social Security Administration, IRS, California EDD, BLS
  ECEC, BLS OEWS, SHRM 2025 Benchmarking Report. Full citations with dates
  in `data/assumptions.ts`.

## Deviations from the brief (logged as they occur)

- **Execution environment had no working POSIX shell available** (the
  sandboxed Bash tool returned "No suitable shell found" for every
  invocation, including `echo hello`). This means `git init`, `npm install`,
  `vitest run`, `tsc --noEmit`, `next lint`, and `prettier --check` could not
  actually be executed by the agent that wrote this codebase. All source
  files, tests, and configs were written directly via file-write tools and
  are believed correct and internally consistent, but have not been run.
  This is disclosed prominently in `VERIFICATION.md` rather than papered
  over with invented command output. A human (or an agent with a working
  shell) must run `npm install`, `npm test`, `npm run typecheck`, `npm run
lint`, `npm run format:check`, and `git init` plus the commit history
  before this ships. Em-dash/en-dash and BTC-pricing scans were performed
  using the Grep tool (not shell grep) and their real output is pasted into
  VERIFICATION.md, since Grep is a first-class tool independent of the
  broken shell.
- **HR Coordinator, HR Director, and CA/LA metro salary benchmarks** are not
  independently BLS-sourced (per the brief's own explicit allowance). Encoded
  as `estimated: true, notBlsSourced: true` or `singleSourceOnly: true` in
  `data/assumptions.ts`, listed in VERIFICATION.md open items.
- **HRIS/software cost, overhead allocation, and turnover probability rate**
  are unsourced placeholders per the brief's explicit allowance, encoded with
  `sourced: false` flags, listed in VERIFICATION.md open items.
- **CA 2026 FUTA credit reduction final rate** is not yet published (federal
  determination expected later in 2026). The CONFIRMED 2025 effective rate
  (1.8%) is used as the current default with a `pendingUpdate` flag, per the
  brief's own instruction.
