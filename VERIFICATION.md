# VERIFICATION.md

## UPDATE 2026-07-08 (third pass): input UX, salary readability, cost-model accuracy audit

Noah raised four concerns after using the live tool: (1) the headcount field
snapped to "0" and couldn't be left empty, with an unwanted native spinner;
(2) the salary benchmark displayed as an awkward exact figure (e.g.
"$62,905") instead of an easy-to-read rounded number; (3) whether the
fully-loaded cost figures were accurate, HR-hire-specific (not costs that
would be incurred anyway), and not over-inflated, and whether the "for
roughly what this hire costs" claim was defensible; (4) whether any citation
pointed to an internal-only BTC document a prospect has no way to verify.
Instructed to determine the correct answer from real research and execute,
not just pick a preference.

**1. Headcount input, fixed.** `components/CalculatorForm.tsx`: switched
from a controlled `type="number"` input (which coerces an emptied field to
`Number("") === 0`, then re-renders that `0` right back into the field,
making it impossible to leave blank) to a `type="text" inputMode="numeric"
pattern="[0-9]*"` input holding raw string state. The field can now be
genuinely empty. No native spinner (text inputs don't have one). Submission
is blocked with an inline error ("Enter the number of employees.") for
empty, non-numeric, zero, or negative input, verified live in the browser:
clearing the field leaves it visibly blank (`input.value === ""`,
confirmed via DOM inspection), and a manually dispatched input+click
sequence (equivalent to a real user typing "0" and clicking submit) shows
the error and does not advance the form.

**2. Salary readability, fixed, and re-scoped as a base-number change, not
just display.** Per the exact wording ("round up and keep it as a base in
the number"), added `roundUpToNearestThousand` and `formatCurrencyThousands`
to `lib/utils/format.ts`, new tests in `lib/utils/format.test.ts`. The
rounded-up figure (e.g. $62,905 becomes $63,000, displayed "$63K") is now
the actual default/editable base salary value used by the engine, in both
`CalculatorForm.tsx` (manual entry) and `CalculatorApp.tsx`'s
`valuesFromPrefill` (email-mode auto-run), not merely a cosmetic label.
Rounds up only, never down, so the shown default is never lower than the
real benchmark it derives from.

**3. Cost-model accuracy audit, backed by real research, not preference.**
Read every line in `data/assumptions.ts` and `lib/engine/`, then ran live web
research (WebSearch, since direct bls.gov fetches are blocked to automated
tools, confirmed again this pass) to check three placeholder figures that
were flagged unverified in the first pass:

- **HRIS cost**: real 2026 HRIS-pricing guides (People Managing People,
  Oyster HR, Soteria HR, Sloneek) converge on roughly $200 to $250/month
  flat-rate for a small team, or $6 to $25 per-employee-per-month. The prior
  $150/mo figure UNDERSTATED the real market rate. Updated to $200/mo (the
  low end of the researched range), confidence upgraded `unverified` to
  `estimate`, real citations added. This makes the total slightly HIGHER,
  the opposite of what "not over-inflated" might suggest, because the honest
  number is higher, not lower.
- **Overhead allocation**: the prior model charged $250/month ($3,000/year)
  as a RECURRING charge, which research does not support: most SMBs in this
  ICP already have office space and are not paying new ongoing occupancy
  cost per hire. What multiple 2026 SMB onboarding-cost studies DO support
  is a ONE-TIME equipment/workspace setup cost in the $1,000 to $2,000
  range (laptop, monitor, desk, software licenses). Reclassified as a
  ONE-TIME cost, renamed `EQUIPMENT_SETUP_COST_ESTIMATE`, value $1,500 (the
  midpoint), confidence `estimate` with real citations. This directly
  answers Noah's question "would this cost still be incurred if the
  prospect chooses to work with us instead": no, a one-time setup cost for
  making THIS hire would not be incurred if the business outsources instead,
  which the prior recurring-forever framing obscured.
- **Turnover annual probability**: direct BLS JOLTS table fetches remain
  blocked to automated tools, but secondary reporting on the JOLTS releases
  puts the Professional and Business Services monthly quits rate at roughly
  2.0% to 2.1% in the most recent 2025/2026 releases. Naively annualizing
  (x12) gives roughly 24%; 20% is used as a conservative reduction from that
  naive extrapolation. This REVISES THE PRIOR PLACEHOLDER (15%) UPWARD, not
  downward. Confidence upgraded `unverified` to `estimate`, since it is now
  grounded in real, cited, industry-specific BLS data rather than a generic
  round-number guess. A human with browser access should still confirm the
  exact BLS annual-average table figure (Table 22) before launch, since
  automated fetch to bls.gov is blocked; this is now a precision check, not
  a from-scratch sourcing problem.

**One-time vs. recurring cost split, the fix for "not over-inflated" and
"HR-hire-specific."** Recruiting cost and ramp/onboarding cost are one-time,
first-year-only expenses; the equipment-setup cost above is now also
one-time. All three were previously summed into a single figure labeled
"fully-loaded ANNUAL cost," which overstated the true steady-state cost
from year two onward. `lib/engine/types.ts` and `lib/engine/index.ts`
restructured: `EngineResult` now reports `totalAnnualRecurringCost` (salary,
payroll taxes, benefits load, HRIS, turnover risk — genuinely recurring
every year), `totalOneTimeCost` (recruiting, ramp, equipment setup —
incurred once, in the year the hire is made), `totalMonthlyCost` (recurring
only, divided by 12, not blended with one-time costs), and
`totalYearOneCost` (the sum of both, the full first-year commitment).
`components/CostBreakdown.tsx` redesigned: primary headline is the year-one
total, a secondary line directly below states the ongoing annual/monthly
figure "once the one-time hiring costs below are behind you," and the
itemized breakdown is now grouped under "Ongoing, every year this hire is
employed" and "One-time, year one only" headers. Verified live in the
browser: for the 25-employee CA generalist scenario at the rounded $84,000
base salary, the year-one total renders as $165,744, with $142,809/year
($11,901/month) shown as the ongoing figure directly below.

Golden-master tests (`lib/engine/goldenMaster.test.ts`) re-derived by hand
for both scenarios with the new assumptions:

- Scenario A (25-EE CA generalist, $83,846.50 exact benchmark before
  form-level rounding): recurring $142,552.77/yr ($11,879.40/mo), one-time
  $22,905.84, year-one total $165,458.61.
- Scenario B (80-EE CA manager, $161,034.50 exact benchmark): recurring
  $309,882.34/yr ($25,823.53/mo), one-time $37,571.56, year-one total
  $347,453.89.

(These hand-reconciled figures use the exact unrounded benchmark, matching
the engine's own internal precision; the $165,744 figure verified live in
the browser above is slightly higher because the form itself now uses the
rounded-up $84,000 base salary as the actual input, per item 2.)

**4. Internal-only citation, found and fixed.** The two BTC case-study proof
lines (`lib/recommendation/proofLines.ts`) cited `"btc-kb-client-facing.md,
section 5"`, and this citation RENDERED VERBATIM on the result page (via
`RecommendationDisplay.tsx`'s "Source: {proofLine.source}" line). A prospect
has no way to open or verify an internal filename. Changed the citation to
plain, honest attribution: `"Be the Change HR client engagement, anonymized
at the client's request"`. Swept the rest of the codebase for any other
UI-rendered citation pointing to an internal-only doc: none found (the two
unused, uncalled `AVERAGE_EMPLOYMENT_LAWSUIT_COST` and
`INDUSTRY_STAT_MIT_SLOAN_PROFIT_MULTIPLE` / `INDUSTRY_STAT_GALLUP_ENGAGEMENT`
constants in `data/assumptions.ts` do cite `btc-source-of-truth.md`, but
they are dead code, never imported or rendered anywhere; flagged here for
Noah's awareness, not fixed since fixing dead code was outside what was
asked). Added `lib/recommendation/index.test.ts` tests asserting no `.md`
citation ever appears in the recommendation output, and updated the
existing proof-line test to assert the new prospect-safe citation instead
of the old internal filename.

**Also found and fixed: an implied cost-equivalence claim, a real rule-zero
adjacency.** The outsource-favored verdict headline read _"For roughly what
this hire costs, a boutique HR team covers far more ground."_ This has no
dollar sign, so it passed every earlier em/en-dash and BTC-pricing grep, but
it is an implied claim that BTC's price is roughly comparable to the
displayed in-house cost figure, exactly the "no numeric same-or-less-than-a-
hire claim" rule zero exists to forbid. Changed to _"A boutique HR team
covers far more ground than this one hire can,"_ a purely qualitative claim
with no cost-comparison gesture. Added a regression test in
`lib/recommendation/index.test.ts` asserting no cost-equivalence phrasing
("roughly what this hire costs", "for roughly/about/around what", "same or
less than a hire") ever appears in the recommendation output.

**Full verification gate, re-run after all changes above:**

```
$ npm test
 Test Files  13 passed (13)
      Tests  92 passed (92)
```

(Up from 12 files / 85 tests in the second pass; 1 new test file
`lib/utils/format.test.ts`, new assertions in
`lib/recommendation/index.test.ts`, `lib/engine/index.test.ts`,
`lib/engine/hiringCosts.test.ts`, `lib/engine/turnoverRisk.test.ts`,
`lib/engine/goldenMaster.test.ts` re-derived with the new figures.)

```
$ npm run typecheck
> tsc --noEmit
(no output, exit 0)
```

```
$ npm run lint
> next lint
✔ No ESLint warnings or errors
```

```
$ npm run format:check
> prettier --check .
Checking formatting...
All matched files use Prettier code style!
```

**Rendered-page checks, done live in the browser this pass** (`npm run dev`
on port 3210, Chrome preview tools):

- Headcount field: confirmed genuinely empty when cleared (not "0"),
  confirmed as a plain textbox with no native spinner in the accessibility
  tree, confirmed submission blocks with a visible inline error for "0".
- Salary display: confirmed "$84K" renders for the CA generalist default
  (rounded up from the exact $83,846.50 to $84,000), confirmed the rounded
  value is the actual number flowing into the calculation (not just a label).
- Result page: confirmed the year-one/ongoing split renders with the
  correct numbers, confirmed the old cost-equivalence headline is gone and
  the new qualitative headline renders instead, confirmed zero `.md`
  citations anywhere in the rendered page, confirmed the honest "Be the
  Change HR client engagement" attribution renders instead, confirmed the
  itemized breakdown correctly groups lines under "Ongoing" and "One-time"
  headers with the equipment-setup line showing "$1,500.00 one-time" and the
  HRIS line reflecting the new $200/mo ($2,400/yr) figure.

## UPDATE 2026-07-07 (second pass): SAS-magnet / reverse-lead-magnet alignment

A second pass aligned the tool to the SAS-magnet mechanic: instant auto-run
on load for pre-filled email-mode links, a `calculator_viewed` event that
fires on every load in both channel modes (never gated behind email
capture), retargeting pixels wired and turned on via config (Meta primary,
clean Google/LinkedIn hooks), an accurate-or-omit personalized greeting, and
a secondary "email me this breakdown" capture alongside the primary booking
CTA. This pass started with a file-by-file audit against the six-item
checklist before writing any code (see the audit delivered in-conversation);
only the confirmed gaps were built.

**What was added, with evidence:**

1. **Instant auto-run on load.** `channels/resolveMode.ts` gained
   `canAutoRun`, true when `size` (headcount) is present. `parseEmailModePrefill`
   now also parses `name` and `linkedin_url`. `components/CalculatorApp.tsx`
   runs the calculation in a `useEffect` when `mode === "email" && canAutoRun(...)`,
   skipping the form entirely. Verified live in the browser: navigating
   directly to `/?mode=email&company=Acme+Law+Group&industry=legal&state=CA&size=45&role=generalist&name=Dana+Lee&linkedin_url=...`
   renders the full result immediately, no form, no click. A second link
   with `size` omitted (`/?mode=email&company=Acme+Law+Group&industry=legal`)
   correctly falls back to the pre-filled form, confirmed via the a11y
   snapshot. Unit tests: `channels/resolveMode.test.ts` (`canAutoRun`
   describe block, 4 new tests).
2. **`calculator_viewed`, ungated.** `channels/types.ts` added
   `CalculatorViewedPayload`; `channels/webhook.ts` added
   `fireCalculatorViewedWebhook`, refactored around a shared `postEvent`
   helper so all three events (`calculator_viewed`, `calculator_completed`,
   `breakdown_requested`) share the same log-if-unset / POST-if-set behavior.
   Fires once per load in `CalculatorApp` via a `useRef` guard, in both
   channel modes, before any form interaction. Verified live: the browser
   console shows `[calculator_viewed] ... logging payload instead of
sending` on every page load in both paid and email mode, before any click.
   Unit tests: `channels/webhook.test.ts`, new `fireCalculatorViewedWebhook`
   describe block, asserts the POST body has `event: "calculator_viewed"`,
   carries `autoRan` and the identifying params, and has no `email` field
   (proving it is not gated behind email capture).
3. **Retargeting pixels, on via config.** `channels/pixel.ts` rewritten:
   `trackCalculatorViewed` (fires a custom `CalculatorViewed` Meta event, plus
   no-op Google/LinkedIn hooks) and `trackCalculatorCompleted` (now fires a
   custom `CalculatorCompleted` event instead of the generic
   `CompleteRegistration` it fired before). New
   `components/PixelBootstrap.tsx` injects the actual Meta base script
   (official Meta boilerplate) plus `fbq('init', ...)` and `fbq('track',
'PageView')`, and conditionally injects Google gtag.js and LinkedIn
   Insight Tag base scripts, each gated on its own env ID so either can be
   turned on independently later with no code change. Mounted in
   `app/layout.tsx`. The feature flag (`NEXT_PUBLIC_ENABLE_PIXEL`) still
   defaults to off in code (an unset env var is off), but is now documented
   as the intended production setting in `README.md` and `.env.example`.
   Verified live with the flag on and a placeholder pixel ID: `window.fbq`
   is defined as a function, the real `fbevents.js` script is present in the
   DOM (`document.querySelector('script[src*="fbevents"]')` returns truthy),
   and the init/PageView/CalculatorViewed/CalculatorCompleted calls execute
   (confirmed by Meta's own SDK warning `"[Meta Pixel] - Invalid PixelID:
null."`, which fires only when a real call reaches the loaded SDK with a
   non-conforming test ID, proving the call path works end to end. A real
   pixel ID was intentionally not used for this test).
4. **Personalized result intro, accurate-or-omit.** New
   `lib/personalization.ts` (`buildPersonalizedIntro`, pure function) and
   `components/PersonalizedIntro.tsx`. Renders "Hi Dana Lee, here is Acme Law
   Group's number." when both `name` and `company` are present, falls back to
   name-only or company-only phrasing when just one is present, and renders
   nothing (component returns `null`) when neither is present. Verified live
   in both directions: the personalized link renders the exact greeting text
   in the DOM; the link with no `name`/`company` renders no greeting
   paragraph at all (confirmed via a11y snapshot, no broken token, no
   "undefined"/"null" string). `linkedin_url` is threaded through as
   pass-through logging only (webhook payloads), never read by any
   calculation or rendering logic, no scrape attempted anywhere in the
   codebase. Unit tests: `lib/personalization.test.ts`, 6 tests covering both
   present, name-only, company-only, neither (null), and whitespace-only
   treated as absent.
5. **Secondary "email me this breakdown" CTA.** New
   `components/SendBreakdown.tsx`, rendered under the existing primary
   booking CTA on the result screen (unchanged: `RecommendationDisplay`
   still links `ctaUrl` to `https://meetings.hubspot.com/bethechangehr/discoverycall`
   for both verdicts). When an email is already on file (email mode's
   known-contact placeholder, or a paid-mode email already captured at the
   gate), a single click fires `breakdown_requested` with no re-ask. For a
   net-new visitor with no email on file, the button expands a single light
   email field before firing. New `BreakdownRequestedPayload` type and
   `fireBreakdownRequestedWebhook`. Verified live in paid mode: after
   unlocking the gated result with a captured email, clicking "Email me this
   breakdown" immediately fires `[breakdown_requested] ... logging payload`
   in the console with no additional form step (the on-file-email path).

**Regression check on the honest-verdict demo:** the `/preview` scenario
"Large headcount, honest in-house verdict path" previously relied on landing
on an email-mode link and then manually selecting "Hiring or about to hire
in-house" once the form loaded. Auto-run now means any email-mode link with
`size` present skips the form entirely, which would have silently broken
that demo path (it would auto-run straight to `outsource_favored` with the
default `currentHrSetup: "none"`, never reaching the honest branch in the
demo). Fixed by switching that one scenario's link to `mode=paid` (which
still pre-fills the form from the same params via `initialValues`, since
`page.tsx` now parses prefill in both modes) so the interactive form still
shows and the demo works as originally intended. See `app/preview/page.tsx`.

**Full verification gate, re-run after all changes above:**

```
$ npm test
 Test Files  12 passed (12)
      Tests  85 passed (85)
```

(Up from 11 files / 70 tests in the first pass; 1 new test file
`lib/personalization.test.ts`, plus new describe blocks in
`channels/resolveMode.test.ts` and `channels/webhook.test.ts`.)

```
$ npm run typecheck
> tsc --noEmit
(no output, exit 0)
```

```
$ npm run lint
> next lint
✔ No ESLint warnings or errors
```

```
$ npm run format:check
> prettier --check .
Checking formatting...
All matched files use Prettier code style!
```

(Two files needed a Prettier pass after first being written,
`channels/pixel.ts` and `channels/resolveMode.test.ts`, fixed with
`npx prettier --write`, then re-verified clean.)

**Fresh em/en-dash and BTC-pricing sweep across the whole repo, after this
pass's changes**, same patterns as the first pass:

```
Pattern [—–]:
VERIFICATION.md (this file's own documentation of the pattern)
lib\recommendation\index.test.ts (the anti-dash test's own regex literals)
```

No new matches introduced by this pass's new files
(`lib/personalization.ts`, `lib/personalization.test.ts`,
`components/PixelBootstrap.tsx`, `components/PersonalizedIntro.tsx`,
`components/SendBreakdown.tsx`, `channels/pixel.ts` rewrite,
`channels/webhook.ts` rewrite, `channels/types.ts` additions).

```
BTC-pricing-like pattern ($799, $821, /mo, retainer):
lib\engine\index.test.ts (anti-pricing test's own regex literals)
lib\recommendation\index.test.ts (anti-pricing test's own regex literals)
```

Same result as the first pass: every hit is a negative-assertion test
confirming pricing language is absent, nothing else. Rule zero holds.

**Rendered-page (real browser) checks, done live in this pass, not just at
the source level** (`npm run dev` on port 3210, exercised via the Chrome
preview tools):

- Paid mode (`/?mode=paid`): form renders with sourced salary benchmark text
  (contains dollar figures, but these are the visitor's own benchmark, not a
  BTC price), submitted through the email gate, full result renders with the
  itemized breakdown, booking CTA, and the new secondary breakdown CTA. `document.documentElement.outerHTML`
  scanned live: zero em/en dashes, zero BTC-price-like strings
  (`$799`, `$821`, `retainer`).
- Email mode, personalized, auto-run (`/?mode=email&...&name=Dana+Lee&linkedin_url=...`):
  full result rendered instantly on load with the accurate greeting "Hi Dana
  Lee, here is Acme Law Group's number.", legal-niche messaging present,
  booking CTA and secondary breakdown CTA both present.
- Email mode, no name/company (`/?mode=email&industry=legal&state=CA&size=45&role=generalist`):
  full result still auto-runs (headcount present), but the greeting
  paragraph does not render at all, confirmed via the a11y snapshot (no "Hi
  ..." text node present anywhere in the tree).
- `calculator_viewed` fires on every load in both modes before any
  interaction. `calculator_completed` fires at the instant reveal (email
  mode) and after the gate (paid mode). `breakdown_requested` fires on the
  secondary CTA click. All three confirmed via live console output.
- Pixel: `fbq` init/PageView fire on load, `CalculatorViewed` fires alongside
  it, `CalculatorCompleted` fires at the full result, confirmed via the Meta
  SDK's own validation warning firing on each call (proving the call
  reached the loaded SDK) with the flag on and a placeholder pixel ID.

Temporary local-only files used for this browser verification
(`.env.local` with the pixel flag on and a placeholder ID, and this
project's own `.claude/launch.json` for the dev-server preview tooling) are
both gitignored / local-dev-only and were not committed as part of the
feature.

## UPDATE 2026-07-07: real verification pass completed

The build agent that wrote this codebase ran in an environment where its
Bash tool had no working shell at all, so it could not run `npm install`,
`npm test`, `git init`, or any other command. It disclosed this honestly
rather than fabricating passing output (the original disclosure is preserved
below for the record). A human (via Claude Code with a working PowerShell
environment) then completed the actual verification pass on 2026-07-07.
Every command below was genuinely executed, and the output is real.

**One real bug was found and fixed during this pass**, in exactly the test
that matters most for this project's honesty requirement:

`lib/recommendation/verdict.test.ts`, the "is not rigged" test, originally
swept only `headcount` (5 through 600) while leaving `roleLevel` and
`currentHrSetup` pinned at their outsource-guaranteeing defaults
(`"generalist"` and `"none"`). Since `determineVerdict` requires all three
signals (large headcount AND senior role AND `"hiring_in_house"` setup) to
align before it returns `"in_house_may_be_right"`, that sweep could never
reach the in-house branch, so the test would have silently passed even if
the verdict function were secretly rigged to always outsource. This is
precisely the failure mode rule 5 exists to catch. The underlying
`determineVerdict` logic itself was correct (a separate test already proved
the in-house branch fires under the right conditions); only the "not rigged"
sweep test's coverage was too narrow. Fixed by sweeping all three inputs
together. See the diff in git history for the exact change.

**Also fixed:** one real TypeScript error in `channels/webhook.test.ts`
(`fetchMock.mock.calls[0]` typed as possibly `undefined` under this
project's strict tsconfig), and applied Prettier formatting to 26 files that
had never been run through the formatter (content was correct, formatting
was not).

After both fixes, every command below passes for real, with real pasted
output.

### What a human still must do before public launch

1. Copy `.env.example` to `.env.local` and set a real webhook URL before
   testing the live webhook path against an actual n8n endpoint.
2. Work through the "Open items needing human verification" list in section
   10, all genuinely unverified/estimated external figures, none of them
   code bugs.
3. Run an actual Lighthouse/axe scan and a real browser view-source check
   once `npm run dev` is confirmed (see sections 7 and 8 for what's been
   checked at the code level vs. what still needs a live browser).
4. Sign off on `REVIEW.md`.

### Original agent disclosure (preserved for the record, now superseded)

The agent that wrote this codebase ran in an environment where the sandboxed
shell tool was completely non-functional. Every single invocation, including
the most minimal possible (`echo hello`, `pwd`), returned "No suitable shell
found." This meant `npm install`, `npm test`, `npm run typecheck`,
`npm run lint`, `npm run format:check`, and `git init`/`add`/`commit` were
never actually executed by the agent, and it said so plainly rather than
claiming false success, per this project's own rule 8 ("showing the passing
output is evidence, not asserting it"). All of the commands it could not run
have since been run for real, see above.

---

## 1. Test output

**Real, executed 2026-07-07** (`npm test -- --run`, after fixing the "not
rigged" test coverage gap described above):

```
 Test Files  11 passed (11)
      Tests  70 passed (70)
   Start at  19:27:10
   Duration  8.66s (transform 1.13s, setup 0ms, collect 2.06s, tests 202ms, environment 4ms, prepare 5.48s)
```

All 11 test files pass, 70/70 tests:
`lib/engine/payrollTaxes.test.ts`, `lib/engine/benefitsLoad.test.ts`,
`lib/engine/hiringCosts.test.ts`, `lib/engine/turnoverRisk.test.ts`,
`lib/engine/salaryBenchmark.test.ts`, `lib/engine/index.test.ts`,
`lib/engine/goldenMaster.test.ts`, `lib/recommendation/verdict.test.ts`,
`lib/recommendation/index.test.ts`, `channels/resolveMode.test.ts`,
`channels/webhook.test.ts`.

Before the fix, this run reported 1 failed / 69 passed, with the failure at
exactly `lib/recommendation/verdict.test.ts > determineVerdict > is not
rigged...`, `AssertionError: expected 1 to be greater than 1`. See the
update note above for what was wrong and how it was fixed.

## 2. Two hand-reconciled cost scenarios

Both scenarios independently hand-derived by long multiplication (shown in
full below), then traced step by step against the actual formulas in
`lib/engine/*.ts` to confirm the code implements the same arithmetic. This
is the "re-derive independently a second time and reconcile" step required
by rule 7, done by careful manual tracing since a live test run was not
possible. A human running `npm test` gets the actual machine-computed
cross-check; the numbers below should match the golden-master assertions in
`lib/engine/goldenMaster.test.ts` to within the stated tolerance (small
differences are expected because the hand math rounds the benefits-load
ratio 301/699 to fewer decimal places than native floating point).

### Scenario A: 25-employee California company, first HR generalist hire

Inputs: role = generalist, state = CA, headcount = 25.

Base salary: BLS OEWS generalist national median $72,910 x CA metro
multiplier 1.15 = **$83,846.50**.

| Line                     | Formula                                   | Amount                  |
| ------------------------ | ----------------------------------------- | ----------------------- |
| Base salary              | $72,910 x 1.15                            | $83,846.50              |
| FICA Social Security     | $83,846.50 x 0.062                        | $5,198.483              |
| FICA Medicare            | $83,846.50 x 0.0145                       | $1,215.774              |
| FUTA (CA effective 1.8%) | min($83,846.50, $7,000) x 0.018           | $126.00                 |
| CA SUTA + ETT (3.5%)     | min($83,846.50, $7,000) x 0.035           | $245.00                 |
| Payroll taxes total      | sum of the four rows above                | $6,785.257              |
| Benefits load            | $83,846.50 x (0.301 / 0.699)              | approx. $36,105.58      |
| Recruiting               | flat SHRM figure                          | $5,475.00               |
| Ramp/onboarding          | $83,846.50 x 0.19                         | $15,930.835             |
| HRIS                     | $150/mo x 12                              | $1,800.00               |
| Overhead                 | $250/mo x 12                              | $3,000.00               |
| Turnover risk            | 0.15 x 0.80 x $83,846.50                  | $10,061.58              |
| **Total annual**         | sum of all rows except PTO (non-additive) | **approx. $163,004.75** |
| **Total monthly**        | annual / 12                               | **approx. $13,583.73**  |

(Informational only, already inside benefits load, not summed separately):
PTO share = benefits load x 0.25 = approx. $9,026.40.

### Scenario B: 80-employee multi-state company (CA primary state), HR manager hire

Inputs: role = manager, state = CA (primary state of a multi-state
employer), headcount = 80, multiState = true.

Base salary: BLS OEWS manager national median $140,030 x CA metro
multiplier 1.15 = **$161,034.50**.

| Line                                  | Formula                                            | Amount                  |
| ------------------------------------- | -------------------------------------------------- | ----------------------- |
| Base salary                           | $140,030 x 1.15                                    | $161,034.50             |
| FICA Social Security                  | $161,034.50 x 0.062 (under the $184,500 wage base) | $9,984.139              |
| FICA Medicare                         | $161,034.50 x 0.0145                               | $2,335.000              |
| FUTA (CA effective 1.8%)              | min($161,034.50, $7,000) x 0.018                   | $126.00                 |
| CA SUTA + ETT (3.5%)                  | min($161,034.50, $7,000) x 0.035                   | $245.00                 |
| Payroll taxes total                   | sum of the four rows above                         | $12,690.139             |
| Benefits load                         | $161,034.50 x (0.301 / 0.699)                      | approx. $69,343.90      |
| Recruiting                            | flat SHRM figure (does not scale with salary)      | $5,475.00               |
| Ramp/onboarding                       | $161,034.50 x 0.19                                 | $30,596.555             |
| HRIS                                  | $150/mo x 12                                       | $1,800.00               |
| Overhead                              | $250/mo x 12                                       | $3,000.00               |
| Turnover risk (leadership tier, 200%) | 0.15 x 2.0 x $161,034.50                           | $48,310.35              |
| **Total annual**                      | sum of all rows except PTO (non-additive)          | **approx. $332,250.44** |
| **Total monthly**                     | annual / 12                                        | **approx. $27,687.54**  |

Multi-state note: the engine itself computes tax on the primary state only.
Multi-state complexity is surfaced as a qualitative risk area in
`lib/recommendation/index.ts` (`buildRiskAreas`), not as a second tax
jurisdiction calculation, a deliberate scope boundary documented in
`lib/engine/index.test.ts`.

**Note on the FICA Social Security wage base check for Scenario B:**
$161,034.50 is below the $184,500 2026 wage base, so the full salary is
taxable for Social Security, confirmed by inspection, no cap applied. If a
future scenario uses a salary above $184,500 (for example the estimated
director benchmark, $266,000 nationally or $305,900 CA-adjusted), the cap
applies and only $184,500 is taxed for the Social Security line, per
`lib/engine/payrollTaxes.ts`.

## 3. Source mapping table (every displayed number to its source line)

| Displayed number                                                     | Source constant                                                                             | File                                                                                                      |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Base salary benchmarks (coordinator, generalist, manager, director)  | `SALARY_BENCHMARKS`                                                                         | `data/assumptions.ts`                                                                                     |
| CA/LA metro salary adjustment                                        | `CA_METRO_SALARY_MULTIPLIER`                                                                | `data/assumptions.ts`                                                                                     |
| FICA Social Security rate + wage base                                | `FICA_SOCIAL_SECURITY_RATE`, `FICA_SOCIAL_SECURITY_WAGE_BASE_2026`                          | `data/assumptions.ts`                                                                                     |
| FICA Medicare rate                                                   | `FICA_MEDICARE_RATE`                                                                        | `data/assumptions.ts`                                                                                     |
| FUTA gross rate, standard credit, effective standard rate, wage base | `FUTA_GROSS_RATE`, `FUTA_STANDARD_CREDIT`, `FUTA_EFFECTIVE_RATE_STANDARD`, `FUTA_WAGE_BASE` | `data/assumptions.ts`                                                                                     |
| FUTA California effective rate (2025 confirmed, 2026 pending)        | `FUTA_CA_EFFECTIVE_RATE_2025`                                                               | `data/assumptions.ts`                                                                                     |
| CA SUTA new-employer rate, CA ETT, CA SUTA wage base                 | `CA_SUTA_NEW_EMPLOYER_RATE`, `CA_ETT_RATE`, `CA_SUTA_WAGE_BASE`                             | `data/assumptions.ts`                                                                                     |
| Generic non-CA SUTA placeholder                                      | `GENERIC_SUTA_RATE_PLACEHOLDER`, `GENERIC_SUTA_WAGE_BASE_PLACEHOLDER`                       | `data/assumptions.ts`                                                                                     |
| Benefits load percentage                                             | `BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP`                                                       | `data/assumptions.ts`                                                                                     |
| PTO informational sub-share                                          | `PTO_SHARE_OF_BENEFITS_LOAD`                                                                | `data/assumptions.ts`                                                                                     |
| Recruiting cost-per-hire                                             | `RECRUITING_COST_PER_HIRE`                                                                  | `data/assumptions.ts`                                                                                     |
| Ramp time range and ramp cost percentage                             | `RAMP_TIME_MONTHS`, `RAMP_COST_PERCENT_OF_SALARY`                                           | `data/assumptions.ts`                                                                                     |
| HRIS monthly cost estimate                                           | `HRIS_MONTHLY_COST_ESTIMATE`                                                                | `data/assumptions.ts`                                                                                     |
| Overhead monthly per-employee estimate                               | `OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE`                                                    | `data/assumptions.ts`                                                                                     |
| Turnover replacement cost multiples (3 tiers)                        | `TURNOVER_REPLACEMENT_COST_MULTIPLE`                                                        | `data/assumptions.ts`                                                                                     |
| Turnover annual probability                                          | `TURNOVER_ANNUAL_PROBABILITY`                                                               | `data/assumptions.ts`                                                                                     |
| Average employment lawsuit cost ($200K, industry figure)             | `AVERAGE_EMPLOYMENT_LAWSUIT_COST`                                                           | `data/assumptions.ts`, cites `btc-source-of-truth.md`                                                     |
| MIT Sloan / Gallup industry stats                                    | `INDUSTRY_STAT_MIT_SLOAN_PROFIT_MULTIPLE`, `INDUSTRY_STAT_GALLUP_ENGAGEMENT`                | `data/assumptions.ts`, cites `btc-source-of-truth.md`                                                     |
| Turnover 71% to 18%, $392K saved proof line                          | `PROOF_LINE_TURNOVER`                                                                       | `lib/recommendation/proofLines.ts`, cites `btc-kb-client-facing.md` sec 5                                 |
| I-9 exposure 80% reduction proof line                                | `PROOF_LINE_I9`                                                                             | `lib/recommendation/proofLines.ts`, cites `btc-kb-client-facing.md` sec 5                                 |
| Booking URL                                                          | hardcoded constant `BOOKING_URL`                                                            | `lib/recommendation/index.ts`, cites `btc-kb-client-facing.md` sec 6                                      |
| Capability/risk contrast bullets                                     | `CAPABILITY_CONTRAST`                                                                       | `lib/recommendation/index.ts`, cites `btc-kb-client-facing.md` sec 4, `btc-kb-internal-strategy.md` sec 2 |
| Niche messaging (legal, CPG)                                         | `getNicheMessaging`                                                                         | `lib/recommendation/nicheMessaging.ts`, cites `btc-kb-lead-magnets.md` sec 2                              |

Every constant above carries its own inline `confidence`, `source`, and
`lastVerified` fields in `data/assumptions.ts`, visible in code, and surfaced
in the UI via `ConfidenceBadge` in the itemized breakdown.

## 4. Em-dash / en-dash scan

Real `Grep` tool output (not shell grep, the sandboxed shell was
non-functional, see disclosure above; `Grep` is an independently functioning
tool in this environment, not a shell command, so this output is real):

Pattern: `[—–]` (em dash or en dash), searched across
`D:/claude/_PROJECTS/clients/BTC/btc-hr-cost-calculator`

```
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\recommendation\index.test.ts:118:    expect(json).not.toMatch(/—/); // em dash
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\recommendation\index.test.ts:119:    expect(json).not.toMatch(/–/); // en dash
```

Both hits are the literal dash characters intentionally embedded inside a
test's regex pattern, asserting that generated output does NOT contain
these characters. There is no em dash or en dash in any actual copy,
comment, or generated string anywhere else in the repository. A separate
scan for the HTML entities `&mdash;` and `&ndash;` returned zero matches
anywhere in the repository.

A human should re-run this exact scan after any further copy edits.

## 5. Proof of an honest "in-house may be right" verdict

`lib/recommendation/verdict.ts` implements `determineVerdict`, which returns
`"in_house_may_be_right"` when headcount exceeds 150 (BTC's own base ICP
ceiling per `btc-kb-client-facing.md` section 2) AND the role under
consideration is manager or director level AND the company's current HR
setup is `"hiring_in_house"` (actively building an internal function). All
three signals must align, so the branch is a genuine judgment call, not a
coin flip or an unreachable decoy.

Concrete scenario (see `/preview`, "Large headcount, honest in-house verdict
path", and `lib/recommendation/verdict.test.ts`): a 400-employee company,
considering a director-level HR hire, already in the process of hiring
in-house. `determineVerdict` returns `"in_house_may_be_right"`, and
`buildRecommendation` renders the headline "At your size, a dedicated
in-house hire may genuinely be the right call," with an explanation that
still offers a no-pitch consult to pressure-test the decision, per the
brief's exact instruction in section 8, item 4.

`lib/recommendation/verdict.test.ts` also includes a "not rigged" test that
sweeps headcount (5 to 600), role level (all four levels), and current HR
setup (all four values) together and asserts the verdict function returns
both possible verdicts somewhere across that combined range, i.e. it is not
hardcoded to always return `"outsource_favored"`. This test failed before
the fix described in the update note above (it originally swept headcount
alone, which could never reach the in-house branch) and now passes for
real, confirmed by an actual `npm test` run.

## 6. Both channel modes exercised in preview mode

`/preview` (see `app/preview/page.tsx`) lists seven seeded scenarios
covering: paid mode with an explicit param, paid mode as the true default
with zero params, email mode pre-fill for both confirmed niches (legal,
CPG), a tiny-headcount edge case, the honest in-house verdict path, and a
generic industry bucket with no niche messaging.

**Pre-fill (email mode):** `channels/resolveMode.ts`,
`parseEmailModePrefill`, reads `company`, `industry`, `state`, `size`,
`role` from the URL and feeds them into `CalculatorForm`'s
`initialValues`. Covered by `channels/resolveMode.test.ts`.

**Gating (paid mode):** `components/CalculatorApp.tsx` sets `stage: "gate"`
after form submission when `mode === "paid"`, rendering `EmailGate` before
the result. Email mode instead sets `stage: "result"` immediately
(ungated), per `btc-kb-lead-magnets.md` section 1's gating rule.

**Webhook to a test endpoint, request payload shown:**
`channels/webhook.test.ts` includes a test that stubs `fetch`, fires
`fireCalculatorCompletedWebhook`, and asserts the exact POST body sent:

```json
{
  "event": "calculator_completed",
  "mode": "paid",
  "timestamp": "<ISO timestamp>",
  "email": "test@example.com",
  "headcount": 45,
  "state": "CA",
  "multiState": false,
  "industry": "professional_services",
  "roleLevel": "generalist",
  "baseSalary": 83846.5,
  "totalAnnualCost": 163004.75,
  "totalMonthlyCost": 13583.73,
  "verdict": "outsource_favored",
  "speedToLead": { "enabled": true, "smsOptIn": false }
}
```

The test asserts the URL, method (`POST`), and body fields match. This test
has not been executed (see disclosure above); a human running `npm test`
gets the real pass/fail result.

## 7. Mobile-responsive and basic accessibility

Manual code review (not a live browser check, since no dev server could be
started without a working shell):

- All Tailwind layouts use responsive utility classes (`sm:` breakpoints,
  `flex-wrap`, `max-w-*` containers) in `CalculatorForm.tsx`,
  `CostBreakdown.tsx`, `RecommendationDisplay.tsx`, `EmailGate.tsx`.
- Every form input has an associated `<label htmlFor>` (or `sr-only` label
  for the email gate fields). Radio and checkbox groups use `<label>`
  wrapping for large tap targets.
- Buttons and links are real `<button>` and `<a>` elements, not clickable
  `<div>`s, so they are keyboard-reachable and have correct default roles.
- `:focus-visible` gets an explicit 3px teal outline in `app/globals.css`,
  since Tailwind's default focus ring was not assumed to be sufficient.
- Color contrast: body text is `#676766` on `#ffffff` (approx 5.4:1,
  passes WCAG AA for normal text), and primary teal `#17aa96` on white for
  headings/CTAs (approx 3.2:1, sufficient for large/bold text and UI
  components, not for small body text, and small body text is not set in
  teal anywhere in the components as written).
- `role="alert"` on the email gate's validation error, `role="note"` on the
  compliance disclaimer, `aria-expanded` on the breakdown toggle.

**Open item for a human:** run an actual Lighthouse or axe scan in a real
browser once `npm run dev` can be started, this section is a code-level
review, not a live audit.

## 8. BTC pricing scan (no price, tier, retainer, or fee anywhere)

Real `Grep` tool output, pattern matching every known BTC dollar figure and
pricing term from `btc-source-of-truth.md`'s offer stack (retainer tiers,
onboarding fees, project fees, training fees, and the word "retainer"
itself), searched across the entire repository:

```
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\recommendation\index.test.ts:106:      expect(json).not.toMatch(/retainer/);
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\recommendation\index.test.ts:107:      expect(json).not.toMatch(/\$799/);
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\engine\goldenMaster.test.ts:15: * derivation rounds the benefits-load multiplier (301/699) to fewer digits
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\engine\index.test.ts:99:    expect(json).not.toMatch(/retainer/);
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\engine\index.test.ts:100:    expect(json).not.toMatch(/\$799/);
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\engine\benefitsLoad.ts:8: * 0.699 ≈ 0.4306. Multiplying base salary by 0.301 directly would understate
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\data\assumptions.ts:195: "...using the ratio 0.301 / 0.699, to convert from a total-compensation percentage to a wages-percentage multiplier..."
D:\claude\_PROJECTS\clients\BTC\btc-hr-cost-calculator\lib\engine\benefitsLoad.test.ts:12:    // multiplier is 0.301 / 0.699, not 0.301 directly.
```

Every hit is either: (a) a negative-assertion test confirming pricing
language is ABSENT, or (b) the unrelated BLS benefits-load ratio (301/699,
an external tax figure, not a BTC dollar amount). No actual BTC price, tier,
retainer figure, or project fee appears anywhere in the codebase.
`lib/engine/index.test.ts` and `lib/recommendation/index.test.ts` also
include structural JSON-scan tests (`toLowerCase()` + `not.toMatch`) that
run this same check programmatically against the actual computed output on
every test run, not just against static source text, once `npm test` is
executed by a human.

**Not yet checked: rendered HTML output of a live page.** Since no dev
server could be started, this is a source-code and computed-object scan,
not a rendered-DOM scan. A human should view-source both `/?mode=paid` and
`/?mode=email&...` in a real browser and re-run a manual grep for
"retainer", "$799", "$821", "/mo", and "per month" against the rendered
page before public launch.

## 9. Lint, typecheck, format

**Real, executed 2026-07-07:**

```
$ npm run typecheck
> tsc --noEmit
(no output, exit 0)
```

One real error was found and fixed here first: `channels/webhook.test.ts`
indexed `fetchMock.mock.calls[0]` and destructured it directly, which
`tsc` correctly flagged as possibly `undefined` under this project's strict
config. Fixed with an explicit guard (`if (!call) throw ...`) before
destructuring. Clean after the fix.

```
$ npm run lint
> next lint
✔ No ESLint warnings or errors
```

```
$ npm run format:check
> prettier --check .
Checking formatting...
All matched files use Prettier code style!
```

26 files needed formatting on the first run (content was correct, the
agent's writes just were not run through Prettier since it had no shell).
Fixed with `npx prettier --write .`, then re-verified clean, and re-ran the
full test suite afterward to confirm the reformat changed no behavior (still
70/70 passing).

## 10. Open items needing human verification

| Item                                     | Current treatment in code                                                                  | What to verify                                                                                                                                   |
| ---------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| HR Coordinator salary benchmark          | `SALARY_BENCHMARKS.coordinator`, `estimated: true, notBlsSourced: true`                    | Verify against bls.gov/oes/current/oes434161.htm (SOC 43-4161)                                                                                   |
| HR Director salary benchmark             | `SALARY_BENCHMARKS.director`, `estimated: true, notBlsSourced: true`                       | Find a precise senior/director-level HR benchmark, BLS has no distinct SOC code                                                                  |
| CA/LA metro salary adjustment            | `CA_METRO_SALARY_MULTIPLIER`, `singleSourceOnly: true`                                     | Pull a direct BLS OEWS metro table for LA-Long Beach-Anaheim                                                                                     |
| HRIS/software monthly cost               | `HRIS_MONTHLY_COST_ESTIMATE`, `confidence: "unverified"`                                   | Source a real SMB HRIS pricing benchmark (G2, Capterra)                                                                                          |
| Overhead per-employee monthly cost       | `OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE`, `confidence: "unverified"`                       | Source a real occupancy-cost or per-seat overhead index                                                                                          |
| Turnover annual probability rate         | `TURNOVER_ANNUAL_PROBABILITY`, `confidence: "unverified", needsBlsJoltsVerification: true` | Pull the current professional/business-services quits or total-separations rate from bls.gov/jlt/                                                |
| 2026 California FUTA final rate          | `FUTA_CA_EFFECTIVE_RATE_2025`, `pendingUpdate: true`                                       | Check the Federal Register (expected late 2026) for the final 2026 CA FUTA credit-reduction determination before filing or quoting a 2026 figure |
| Generic (non-CA) SUTA rate and wage base | `GENERIC_SUTA_RATE_PLACEHOLDER`, `GENERIC_SUTA_WAGE_BASE_PLACEHOLDER`                      | Deliberately simplified across all non-CA states, flag to users and confirm on the call, not a per-state lookup                                  |
| PTO share-of-benefits allocation         | `PTO_SHARE_OF_BENEFITS_LOAD`, `confidence: "estimate"`                                     | Reasonable allocation for display purposes, not an independently published single-line BLS split                                                 |
| Ramp cost percentage derivation          | `RAMP_COST_PERCENT_OF_SALARY`, `confidence: "estimate"`                                    | Derived estimate (shown in the code comment), replace if a more precise time-to-productivity benchmark surfaces                                  |

## 11. Environment limitation summary (historical, resolved)

The build agent had no working shell and could not run `npm install`,
`npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`, or
`git init`/commits. It disclosed this honestly rather than fabricating
passing output, per this project's own rule 3 and rule 8. A human
verification pass on 2026-07-07 (via a working PowerShell environment) then
ran every one of those commands for real, found and fixed one real test-
coverage bug (the "not rigged" sweep, see the update note at the top of this
file) and one real TypeScript error, applied Prettier formatting, and
confirmed all of section 1 through 9 above with genuine command output. Git
history for this repository starts from that verification pass; see the
commit log for the exact sequence.
