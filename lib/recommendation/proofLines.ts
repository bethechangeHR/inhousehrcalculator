/**
 * lib/recommendation/proofLines.ts
 *
 * The two real, sourced BTC case studies. Internally tracked in
 * btc-kb-client-facing.md section 5, but that filename is never shown to a
 * prospect, they have no way to open or verify it. The citation shown in the
 * UI is plain, honest attribution to BTC's own client work, not a pseudo
 * external-style citation. Never invent a case study. Exactly one proof line
 * is selected per result (see selectProofLine below), rotating
 * deterministically on a stable key so results are reproducible.
 */

import type { ProofLine } from "./types";

const SOURCE_CITATION =
  "Be the Change HR client engagement, anonymized at the client's request";

export const PROOF_LINE_TURNOVER: ProofLine = {
  headline: "Turnover cut from 71% to 18%",
  detail:
    "An entertainment and production staffing company (anonymized, 20 employees) was facing high turnover potentially costing about $450,000 a year in recruiting, training, development, and benefits. A culture assessment, an HR Program Review, an org restructure, a compensation analysis, new attendance policies, and a peer training program brought turnover from 71% down to 18%, an estimated $392,000 saved.",
  source: SOURCE_CITATION,
};

export const PROOF_LINE_I9: ProofLine = {
  headline: "I-9 exposure cut 80%",
  detail:
    "An LA manufacturing company (anonymized) grew fast during COVID with no HR department and built up I-9 documentation exposure of roughly $72,000 in potential fines. An on-site I-9 audit and documentation correction reduced that exposure by an estimated $58,000, an 80% reduction.",
  source: SOURCE_CITATION,
};

/**
 * Selects exactly one proof line per result. Uses the prompting reason as a
 * light heuristic (a compliance scare leans toward the I-9 exposure story,
 * everything else defaults to the turnover story, which has the broader
 * ICP match). This is a presentation choice, not a claim about which case
 * study applies to the visitor's own business.
 */
export function selectProofLine(promptingReason: string): ProofLine {
  if (promptingReason === "compliance_scare") {
    return PROOF_LINE_I9;
  }
  return PROOF_LINE_TURNOVER;
}
