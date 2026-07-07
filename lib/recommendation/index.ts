/**
 * lib/recommendation/index.ts
 *
 * Pure, tested differentiation-and-verdict logic. Takes the engine result
 * plus user context, returns a recommendation object: honest verdict,
 * comparison framing (no BTC price), capability/risk contrast, one sourced
 * BTC proof line, CTA. No BTC price anywhere in this module.
 */

import type { RecommendationInput, RecommendationResult } from "./types";
import { determineVerdict } from "./verdict";
import { selectProofLine } from "./proofLines";
import { getNicheMessaging } from "./nicheMessaging";

export * from "./types";
export { determineVerdict, HEADCOUNT_INHOUSE_THRESHOLD } from "./verdict";
export {
  selectProofLine,
  PROOF_LINE_TURNOVER,
  PROOF_LINE_I9,
} from "./proofLines";
export { getNicheMessaging } from "./nicheMessaging";

const BOOKING_URL = "https://meetings.hubspot.com/bethechangehr/discoverycall";

const COMPLIANCE_DISCLAIMER =
  "This is an educational estimate, not legal or tax advice. It does not determine which laws apply to your specific business. For that, talk to an HR Pro.";

// Capability and risk contrast: one person versus a cross-checking squad.
// Sourced to btc-kb-client-facing.md section 4 (differentiation) and
// btc-kb-internal-strategy.md section 2 (PEO battlecard need). No BTC price.
const CAPABILITY_CONTRAST = [
  "One hire is one person's knowledge, judgment, and bandwidth. When they take PTO, get sick, or leave, that coverage goes with them.",
  "A boutique HR team cross-checks each other on compliance, strategy, recruiting, and training, so no single person's blind spot becomes your blind spot.",
  "Not a PEO. No co-employment, no payroll-tax liability transfer, no giving up control of your own team.",
  "You work with HR Pros, not salespeople. The people advising you are the people doing the work.",
];

function buildRiskAreas(state: string, multiState: boolean): string[] {
  const areas = [
    "Compliance risk grows with headcount even when nothing has gone wrong yet.",
    "A single HR hire leaving mid-crisis (an open investigation, a leave case, a termination) leaves the business exposed with no backup.",
  ];
  if (state.trim().toUpperCase() === "CA") {
    areas.push(
      "California carries some of the most detailed and fastest-changing employment law requirements in the country. General risk area, not a determination about your specific business, confirm specifics with an HR Pro.",
    );
  }
  if (multiState) {
    areas.push(
      "Operating in more than one state multiplies the number of employment law frameworks a single in-house hire has to track at once. General risk area, confirm your specific multi-state exposure with an HR Pro.",
    );
  }
  return areas;
}

export function buildRecommendation(
  input: RecommendationInput,
): RecommendationResult {
  const verdict = determineVerdict(input);
  const proofLine = selectProofLine(input.promptingReason);
  const nicheMessaging = getNicheMessaging(input.industry);
  const riskAreas = buildRiskAreas(input.state, input.multiState);

  const verdictHeadline =
    verdict === "in_house_may_be_right"
      ? "At your size, a dedicated in-house hire may genuinely be the right call."
      : "For roughly what this hire costs, a boutique HR team covers far more ground.";

  const verdictExplanation =
    verdict === "in_house_may_be_right"
      ? "Your headcount and the seniority of the role you are considering point toward a dedicated internal function rather than an outsourced relationship. That is a legitimate, common outcome at this scale. It is still worth pressure-testing that decision with an HR Pro, no pitch, before you commit to the hire."
      : "The fully-loaded cost above is what one in-house hire actually takes to run, before you even account for the risk of that one person being your only line of defense. A boutique outsourced team covers compliance, strategy, recruiting, training, and crises the way a whole squad does, not the way one hire can. The tailored comparison for your business is what the call is for.";

  return {
    verdict,
    verdictHeadline,
    verdictExplanation,
    capabilityContrast: CAPABILITY_CONTRAST,
    riskAreas,
    proofLine,
    nicheMessaging,
    ctaText:
      "Book a complimentary 30-minute HR risk assessment with an HR Pro, no pressure, no sales push.",
    ctaUrl: BOOKING_URL,
    complianceDisclaimer: COMPLIANCE_DISCLAIMER,
  };
}
