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
}

export interface CalculatorCompletedPayload {
  mode: ChannelMode;
  timestamp: string;
  company?: string;
  email: string;
  phone?: string;
  headcount: number;
  state: string;
  multiState: boolean;
  industry: IndustryBucket;
  roleLevel: HrRoleLevel;
  baseSalary: number;
  totalAnnualCost: number;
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
