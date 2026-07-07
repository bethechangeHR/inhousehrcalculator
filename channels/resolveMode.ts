/**
 * channels/resolveMode.ts
 *
 * Resolves the channel mode from URL search params. Email mode requires an
 * explicit mode=email param (it is a targeted, pre-filled link). Paid mode
 * is the default for any anonymous visitor with no firmographic params,
 * including a bare visit with mode=paid or no mode param at all.
 */

import type { ChannelMode, EmailModePrefill } from "./types";
import type { HrRoleLevel } from "@/lib/engine/types";
import type { IndustryBucket } from "@/lib/recommendation/types";

const VALID_ROLE_LEVELS: HrRoleLevel[] = [
  "coordinator",
  "generalist",
  "manager",
  "director",
];

const VALID_INDUSTRIES: IndustryBucket[] = [
  "legal",
  "natural_products_cpg",
  "retail_ecommerce",
  "professional_services",
  "healthcare",
  "construction_trades",
  "other",
];

export function resolveChannelMode(searchParams: URLSearchParams): ChannelMode {
  const mode = searchParams.get("mode");
  if (mode === "email") return "email";
  return "paid";
}

export function parseEmailModePrefill(
  searchParams: URLSearchParams,
): EmailModePrefill {
  const company = searchParams.get("company") ?? undefined;
  const state = searchParams.get("state") ?? undefined;
  const name = searchParams.get("name") ?? undefined;
  const linkedinUrl = searchParams.get("linkedin_url") ?? undefined;

  const sizeRaw = searchParams.get("size");
  const size = sizeRaw ? Number.parseInt(sizeRaw, 10) : undefined;

  const roleRaw = searchParams.get("role");
  const role =
    roleRaw && VALID_ROLE_LEVELS.includes(roleRaw as HrRoleLevel)
      ? (roleRaw as HrRoleLevel)
      : undefined;

  const industryRaw = searchParams.get("industry");
  const industry =
    industryRaw && VALID_INDUSTRIES.includes(industryRaw as IndustryBucket)
      ? (industryRaw as IndustryBucket)
      : undefined;

  return {
    company,
    state,
    size: size && Number.isFinite(size) && size > 0 ? size : undefined,
    role,
    industry,
    name: name && name.trim().length > 0 ? name.trim() : undefined,
    linkedinUrl:
      linkedinUrl && linkedinUrl.trim().length > 0
        ? linkedinUrl.trim()
        : undefined,
  };
}

/**
 * Whether email mode has enough to compute and show a result on load with no
 * interaction. Headcount (size) is the primary cost driver, so it is the
 * minimum bar: with it, state/role/salary fall back to sourced defaults and
 * the number is meaningful. Without it, the tool degrades gracefully to the
 * pre-filled form instead of showing a result built on pure defaults.
 */
export function canAutoRun(prefill: EmailModePrefill | undefined): boolean {
  return typeof prefill?.size === "number" && prefill.size > 0;
}
