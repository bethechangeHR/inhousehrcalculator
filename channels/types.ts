/**
 * channels/types.ts
 *
 * Thin adapter types for the two channel modes. Engine and recommendation
 * logic are identical across channels, only capture and delivery differ.
 */

import type { HrRoleLevel } from "@/lib/engine/types";
import type { IndustryBucket } from "@/lib/recommendation/types";

export type ChannelMode = "email" | "paid";

export interface EmailModePrefill {
  company?: string;
  industry?: IndustryBucket;
  state?: string;
  size?: number;
  role?: HrRoleLevel;
  /** Optional contact name, used only for an accurate-or-omit greeting on the
   * result page. Never required, never guessed. */
  name?: string;
  /** Optional LinkedIn URL. Pass-through logging only. The tool never scrapes
   * LinkedIn. Enrichment happens upstream in the email pipeline, not here. */
  linkedinUrl?: string;
}

export interface CalculatorCompletedPayload {
  mode: ChannelMode;
  timestamp: string;
  company?: string;
  email: string;
  phone?: string;
  /** Pass-through only, for the n8n pipeline to correlate the lead. Not
   * scraped or used by the tool itself. */
  name?: string;
  linkedinUrl?: string;
  headcount: number;
  state: string;
  multiState: boolean;
  industry: IndustryBucket;
  roleLevel: HrRoleLevel;
  baseSalary: number;
  /** The full first-year cost, including one-time hiring costs. See
   * lib/engine/types.ts EngineResult.totalYearOneCost. */
  totalYearOneCost: number;
  /** The ongoing recurring monthly cost from year two onward, excluding
   * one-time hiring costs. See EngineResult.totalMonthlyCost. */
  totalMonthlyCost: number;
  verdict: string;
  /** Structures the payload for a speed-to-lead SMS handoff even though
   * actual SMS sending is out of scope for this tool. The receiving
   * automation (n8n) decides what to do with these fields. */
  speedToLead: {
    enabled: boolean;
    smsOptIn: boolean;
  };
}

/**
 * calculator_viewed fires on tool load, in a tracked session, with whatever
 * identifying params are present. A click alone is an interest signal, so it
 * must be logged even if the visitor never fills the form or books. This is
 * never gated behind email capture.
 */
export interface CalculatorViewedPayload {
  mode: ChannelMode;
  timestamp: string;
  company?: string;
  name?: string;
  linkedinUrl?: string;
  industry?: IndustryBucket;
  state?: string;
  size?: number;
  role?: HrRoleLevel;
  /** True when email mode had enough params to compute and show a result on
   * load without any interaction. */
  autoRan: boolean;
}

/**
 * breakdown_requested fires when a visitor asks to be emailed their itemized
 * breakdown from the result page. Consistent with the channel-gating rules:
 * known contacts (email mode) are ungated and their on-file address is used,
 * net-new visitors (paid mode) supply a single email at this step.
 */
export interface BreakdownRequestedPayload {
  mode: ChannelMode;
  timestamp: string;
  email: string;
  company?: string;
  name?: string;
  verdict: string;
  totalYearOneCost: number;
}
