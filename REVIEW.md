# REVIEW.md

One-screen checklist for Noah to sign off on before this tool goes public.
See `VERIFICATION.md` first for the full evidence gate, including the
disclosure that automated test/lint/typecheck commands could not be run in
the build environment and still need to be run by a human before launch.

## Before anything else

- [x] `npm install`, `npm test`, `npm run typecheck`, `npm run lint`,
      `npm run format:check` all run for real and passing as of 2026-07-07.
      See `VERIFICATION.md` update note for the one real bug found and fixed
      (a test-coverage gap in the "not rigged" verdict test) and the one
      TypeScript error fixed along the way.
- [x] `btc-logo-color.png` and `btc-logo-white.png` copied into `/public`.
- [x] `git init` and initial commit done as of 2026-07-07.
- [ ] Set `NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL` to the real n8n endpoint in
      the deployment environment (Vercel project settings), not committed
      to the repo.
- [ ] Push to `https://github.com/bethechangeHR/inhousehrcalculator.git`
      once this checklist is signed off.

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
- [ ] **HRIS monthly cost ($150/mo placeholder)**: not sourced to a real
      benchmark. Replace with a real SMB HRIS pricing figure if you want
      more precision here.
- [ ] **Overhead per employee ($250/mo placeholder)**: not sourced. Same as
      above.
- [ ] **Turnover annual probability (15% placeholder)**: could not verify
      against BLS JOLTS this pass. This is the single most important
      "unverified" flag in the tool, since it directly drives the turnover
      risk dollar line. Confirm before launch if at all possible.
- [ ] **California FUTA effective rate (1.8%, confirmed for 2025)**: the
      2026 final rate is not yet published federally. Re-check before the
      next tax year.
- [ ] **Non-CA SUTA (2.7% flat placeholder, all states)**: deliberately
      generic, not state-specific. Confirm you are comfortable shipping
      this simplification for non-CA visitors, with the UI flag in place.

## BTC claims to eyeball confirm

- [ ] **Proof line 1 (turnover 71% to 18%, $392K saved)**: pulled from
      `btc-kb-client-facing.md` section 5. Confirm you are still
      comfortable using this anonymized case study externally.
- [ ] **Proof line 2 (I-9 exposure, 80% reduction)**: same file, same
      section. Same confirmation needed.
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

- [ ] Confirm zero BTC pricing anywhere by opening `/?mode=paid` and
      `/?mode=email&...` in a real browser, viewing source, and searching
      for "$", "retainer", "/mo", "per month". `VERIFICATION.md` section 8
      covers the source-code-level scan; this is the rendered-page check
      that still needs a live browser.
- [ ] Confirm the honest in-house verdict actually renders by visiting
      `/preview` and clicking the "Large headcount, honest in-house verdict
      path" scenario, then selecting "Hiring or about to hire in-house" as
      the current HR setup.
- [ ] Confirm the webhook payload shape in `channels/webhook.ts` matches
      what your n8n workflow expects to receive, adjust field names if
      needed before wiring it to the real workflow.
- [ ] Decide whether to enable the Meta pixel (`NEXT_PUBLIC_ENABLE_PIXEL`)
      and if so, set a real `NEXT_PUBLIC_META_PIXEL_ID`. Off by default.

## Sign-off

- [ ] Noah has reviewed every item above and approves this tool for public
      launch.

Date: ______________ Signed: ______________
