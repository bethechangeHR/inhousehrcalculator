# REVIEW.md

**Live at https://btc-hr-cost-calculator.vercel.app** (deployed 2026-07-07,
auto-promoted to production on its first-ever deploy, before this checklist
was signed off). Noah's call: leave it live and review in place rather than
take it down. Treat items below as the gate for calling this officially
launched, not as a pre-launch blocker on the URL itself.

**2026-07-08, third pass:** fixed the headcount field (was snapping to "0",
had a native spinner, now a plain text field that can be genuinely empty),
rounded salary defaults up to the nearest $1,000 as the actual base number
used ("$63K" instead of "$62,905"), re-sourced HRIS/overhead/turnover-
probability with real research (see below, two of three numbers moved UP,
not down), reclassified one-time hiring costs (recruiting, ramp, equipment
setup) out of the "annual" total into a separate year-one/ongoing split, and
fixed an internal-only citation that was rendering to prospects plus an
implied BTC-price-comparison claim in the outsource-favored headline. Full
detail in `VERIFICATION.md`'s third-pass section. Not yet pushed, see
"Before anything else" below.

**2026-07-07, second pass:** the tool was aligned to the SAS-magnet /
reverse-lead-magnet mechanic. Added: instant auto-run on load for pre-filled
email-mode links (no form, no click, when a headcount param is present),
a `calculator_viewed` event on every load in both modes (never gated behind
email), retargeting pixels wired and code-level enabled by default via
config (Meta primary, clean Google/LinkedIn hooks), an accurate-or-omit
personalized greeting ("Hi Dana, here is Acme's number"), and a secondary
"email me this breakdown" CTA alongside the unchanged primary booking CTA.
See `VERIFICATION.md`'s second-pass section for full evidence. This has not
yet been pushed/deployed, see "Before anything else" below.

One-screen checklist for Noah to sign off on before this tool goes public.
See `VERIFICATION.md` first for the full evidence gate, including the
disclosure that automated test/lint/typecheck commands could not be run in
the build environment and still need to be run by a human before launch.

## Before anything else

- [x] `npm install`, `npm test`, `npm run typecheck`, `npm run lint`,
      `npm run format:check` all run for real and passing as of 2026-07-07.
      See `VERIFICATION.md` update note for the one real bug found and fixed
      (a test-coverage gap in the "not rigged" verdict test) and the one
      TypeScript error fixed along the way. Re-run again in the second pass
      the same day: 85/85 tests, still clean.
- [x] `btc-logo-color.png` and `btc-logo-white.png` copied into `/public`.
- [x] `git init` and initial commit done as of 2026-07-07.
- [ ] Set `NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL` to the real n8n endpoint in
      the Vercel project's environment variables (Project Settings →
      Environment Variables on operations-4362s-projects/btc-hr-cost-calculator),
      not committed to the repo. Not set yet, so the live webhook currently
      no-ops (logs instead of sending) for all three events
      (`calculator_viewed`, `calculator_completed`, `breakdown_requested`).
- [x] Pushed to `https://github.com/bethechangeHR/inhousehrcalculator.git`.
- [x] Deployed to Vercel under the BTC account (operations-4362), connected
      to the GitHub repo for auto-deploy on push to `main`.
- [ ] Second-pass changes (SAS-magnet alignment, see banner above) committed
      and pushed, so the live deploy reflects auto-run, `calculator_viewed`,
      the pixel wiring, personalization, and the secondary breakdown CTA.
      Not yet pushed as of this checklist update.
- [ ] Set `NEXT_PUBLIC_META_PIXEL_ID` to a real Meta pixel ID in Vercel's
      environment variables. `NEXT_PUBLIC_ENABLE_PIXEL` is code-level ready
      to turn on (per Noah's decision to pixel every clicker for cheap
      retargeting), but nothing fires on the live site until both env vars
      are set. `NEXT_PUBLIC_GOOGLE_ADS_ID` / `NEXT_PUBLIC_LINKEDIN_PARTNER_ID`
      are optional, only needed if/when BTC runs Google or LinkedIn ads.

## Numbers to eyeball confirm

- [ ] **HR Coordinator salary ($54,700)**: this is an ESTIMATE, not a
      direct BLS pull (SOC 43-4161 could not be retrieved). Confirm against
      bls.gov/oes/current/oes434161.htm before launch.
- [ ] **HR Director salary ($266,000)**: this is an ESTIMATE, BLS has no
      distinct SOC code for this title. Confirm a better proxy if you have
      one, or accept this as a stated rough proxy.
- [ ] **CA/LA metro salary adjustment (1.15x multiplier)**: single-source,
      not independently cross-confirmed against bls.gov directly. Confirm
      or replace with a direct BLS metro pull if you have access.
- [ ] **HRIS monthly cost (now $200/mo, was $150)**: re-sourced 2026-07-08
      to real 2026 HRIS-pricing guides ($200-$250/mo is the common small-
      team flat-rate range). Confidence upgraded to "estimate." Still worth
      a spot-check against whatever HRIS BTC itself would recommend a
      prospect budget for, but no longer an unsourced guess.
- [ ] **Equipment/workspace setup (now a ONE-TIME $1,500, was a recurring
      $250/mo "overhead" line)**: re-sourced 2026-07-08 to real SMB
      onboarding-cost research ($1,000-$2,000 one-time range). This is a
      structural change, not just a number change, confirm you're
      comfortable with the one-time framing (it no longer repeats every
      year in the total).
- [ ] **Turnover annual probability (now 20%, was 15%)**: re-sourced
      2026-07-08 to real BLS JOLTS professional/business-services quits-
      rate data (direct bls.gov table fetch still blocked to automated
      tools, so this is the best available secondary-sourced figure, not a
      primary-source pull). Confidence upgraded to "estimate." This number
      went UP, which raises the turnover-risk cost line and the total. A
      human with browser access should still try to pull the exact BLS
      annual-average table (Table 22) figure before launch.
- [ ] **California FUTA effective rate (1.8%, confirmed for 2025)**: the
      2026 final rate is not yet published federally. Re-check before the
      next tax year.
- [ ] **Non-CA SUTA (2.7% flat placeholder, all states)**: deliberately
      generic, not state-specific. Confirm you are comfortable shipping
      this simplification for non-CA visitors, with the UI flag in place.

## BTC claims to eyeball confirm

- [ ] **Proof line 1 (turnover 71% to 18%, $392K saved)**: pulled from
      `btc-kb-client-facing.md` section 5 internally. As of 2026-07-08 the
      citation shown TO THE PROSPECT no longer names that internal file
      (it now reads "Be the Change HR client engagement, anonymized at the
      client's request"), since a prospect had no way to open or verify an
      internal filename. Confirm you are still comfortable using this
      anonymized case study externally, and that the new attribution
      wording is how you want it phrased.
- [ ] **Proof line 2 (I-9 exposure, 80% reduction)**: same file, same
      section, same citation fix. Same confirmation needed.
- [ ] **Capability/risk contrast bullets** (`lib/recommendation/index.ts`,
      `CAPABILITY_CONTRAST`): flat retainer, not-a-PEO, HR Pros not
      salespeople. Confirm the wording still matches how you want this
      positioned, no BTC price is stated anywhere in these bullets.
- [ ] **Niche messaging (legal, natural products/CPG)**: confirm the wording
      in `lib/recommendation/nicheMessaging.ts` matches how you currently
      talk about these two niches.
- [ ] **Compliance disclaimer wording**: confirm the exact phrase in
      `lib/recommendation/index.ts` (`COMPLIANCE_DISCLAIMER`) is acceptable
      as your visible "not legal advice" line.
- [ ] **Booking link**: confirm
      `https://meetings.hubspot.com/bethechangehr/discoverycall` is still
      the correct, current booking URL.

## Structural checks

- [x] Confirm zero BTC pricing anywhere by opening `/?mode=paid` and
      `/?mode=email&...` in a real browser and scanning rendered HTML for
      "retainer", "$799", "$821". Done live in this session (dev server,
      Chrome preview tools), see `VERIFICATION.md` second-pass section.
      Human should still spot-check the deployed production URL the same
      way after the second-pass push.
- [ ] Confirm the honest in-house verdict actually renders by visiting
      `/preview` and clicking the "Large headcount, honest in-house verdict
      path" scenario (now a `mode=paid` link so the form still shows), then
      selecting "Hiring or about to hire in-house" as the current HR setup.
- [ ] Confirm the webhook payload shape in `channels/webhook.ts` matches
      what your n8n workflow expects to receive for all three events
      (`calculator_viewed`, `calculator_completed`, `breakdown_requested`),
      adjust field names if needed before wiring it to the real workflow.
- [ ] Set a real `NEXT_PUBLIC_META_PIXEL_ID` in Vercel (see above). The flag
      itself is intended to be on; only the real ID is missing.
- [ ] Confirm the auto-run threshold is right: any email-mode link with a
      `size` (headcount) param now skips the form and shows the result
      instantly. If a cold-email link is ever sent without headcount, it
      degrades to the pre-filled form, confirm that is the desired fallback.
- [ ] Confirm the "email me this breakdown" secondary CTA copy and placement
      (`components/SendBreakdown.tsx`) reads right under the primary booking
      CTA, not competing with it.
- [ ] **Third pass, 2026-07-08:** confirm the year-one/ongoing cost split
      reads clearly (`components/CostBreakdown.tsx`), the headcount field
      behaves correctly (genuinely empty when cleared, no spinner, blocks
      an invalid submit with a visible message), the rounded "$XXK" salary
      default looks right across all four role levels, and that the new
      outsource-favored headline ("A boutique HR team covers far more
      ground than this one hire can") reads well without the removed cost-
      comparison phrasing.
- [ ] Two unused, uncalled constants in `data/assumptions.ts`
      (`AVERAGE_EMPLOYMENT_LAWSUIT_COST` citing the $200K industry lawsuit
      figure, and `INDUSTRY_STAT_MIT_SLOAN_PROFIT_MULTIPLE` /
      `INDUSTRY_STAT_GALLUP_ENGAGEMENT`) still cite `btc-source-of-truth.md`
      in their source field. They are dead code, never imported or rendered
      anywhere, so this is not a live prospect-facing issue, but flagged in
      case you want either wired into the tool later (in which case the
      citation needs the same prospect-safe treatment as the proof lines)
      or removed as unused.

## Sign-off

- [ ] Noah has reviewed every item above and approves this tool for public
      launch.

Date: ______________ Signed: ______________
