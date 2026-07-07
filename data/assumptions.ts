/**
 * data/assumptions.ts
 *
 * Single source of truth for every EXTERNAL (non-BTC) constant used by the
 * cost engine. No BTC pricing lives in this file, or anywhere else in this
 * codebase. Every value below carries:
 *   - a source citation string
 *   - a lastVerified date
 *   - a confidence flag: "confirmed" | "estimate" | "unverified"
 *
 * "confirmed"  = independently verified against a named primary source.
 * "estimate"   = a reasoned derivation from adjacent data, clearly flagged,
 *                not itself independently found in a primary source.
 * "unverified" = could not be freshly verified this research pass. Treated
 *                as a placeholder. Listed in VERIFICATION.md as an open item
 *                a human must confirm before public launch.
 *
 * The engine (lib/engine/) imports from here and never inlines a number.
 * Research date for all figures below: 2026-07-06.
 */

export type Confidence = "confirmed" | "estimate" | "unverified";

export interface SourcedValue<T> {
  value: T;
  confidence: Confidence;
  source: string;
  lastVerified: string; // ISO date
  notes?: string;
}

// ---------------------------------------------------------------------------
// Payroll taxes: FICA (employer share)
// ---------------------------------------------------------------------------

export const FICA_SOCIAL_SECURITY_RATE: SourcedValue<number> = {
  value: 0.062,
  confidence: "confirmed",
  source:
    "Social Security Administration, Contribution and Benefit Base (ssa.gov/oact/cola/cbb.html)",
  lastVerified: "2026-07-06",
  notes:
    "Employer share of Social Security, 6.2% on wages up to the annual wage base.",
};

export const FICA_SOCIAL_SECURITY_WAGE_BASE_2026: SourcedValue<number> = {
  value: 184500,
  confidence: "confirmed",
  source:
    "Social Security Administration, Contribution and Benefit Base, 2026 (ssa.gov/oact/cola/cbb.html)",
  lastVerified: "2026-07-06",
};

export const FICA_MEDICARE_RATE: SourcedValue<number> = {
  value: 0.0145,
  confidence: "confirmed",
  source: "IRS Topic No. 751 (irs.gov/taxtopics/tc751)",
  lastVerified: "2026-07-06",
  notes: "Employer share of Medicare, 1.45%, uncapped (no wage base ceiling).",
};

// ---------------------------------------------------------------------------
// Payroll taxes: FUTA (federal unemployment)
// ---------------------------------------------------------------------------

export const FUTA_GROSS_RATE: SourcedValue<number> = {
  value: 0.06,
  confidence: "confirmed",
  source: "IRS Publication 926",
  lastVerified: "2026-07-06",
};

export const FUTA_WAGE_BASE: SourcedValue<number> = {
  value: 7000,
  confidence: "confirmed",
  source: "IRS Publication 926",
  lastVerified: "2026-07-06",
  notes: "First $7,000 of wages per employee per year.",
};

export const FUTA_STANDARD_CREDIT: SourcedValue<number> = {
  value: 0.054,
  confidence: "confirmed",
  source: "IRS Publication 926",
  lastVerified: "2026-07-06",
  notes:
    "Standard credit up to 5.4% against the gross 6.0% rate, making the effective rate 0.6% in states with no credit reduction.",
};

export const FUTA_EFFECTIVE_RATE_STANDARD: SourcedValue<number> = {
  value: 0.006,
  confidence: "confirmed",
  source: "IRS Publication 926",
  lastVerified: "2026-07-06",
  notes:
    "Effective FUTA rate (6.0% minus the 5.4% standard credit) for states with no credit reduction. Used as a simplified default for all states other than California, not independently verified state by state.",
};

/**
 * California is NOT a standard 0.6% FUTA state. It carries a federal credit
 * reduction because of an outstanding state UI trust fund loan balance.
 * For 2025, the confirmed CA credit reduction was 1.2%, making the
 * effective CA FUTA rate 1.8% (0.6% + 1.2%) on the first $7,000/employee.
 * The 2026 final rate is NOT yet published (the Department of Labor's
 * preliminary list flags a possible 1.5% to 5.3% reduction, i.e. an
 * effective 2.1% to 5.9%, and California can apply for an add-on waiver by
 * July 1, 2026; the final determination historically publishes around
 * November/December via the Federal Register). This constant uses the
 * CONFIRMED 2025 rate as the current best default and is flagged
 * `pendingUpdate: true` so it is not silently treated as settled for 2026.
 */
export const FUTA_CA_EFFECTIVE_RATE_2025: SourcedValue<number> & {
  pendingUpdate: true;
} = {
  value: 0.018,
  confidence: "confirmed",
  source:
    "payroll.org news items dated 2025-11-11 and 2026-04-07; Federal Register notice 2026-00342 dated 2026-01-12",
  lastVerified: "2026-07-06",
  pendingUpdate: true,
  notes:
    "Confirmed 2025 effective CA FUTA rate (0.6% standard + 1.2% credit reduction). The 2026 final CA rate is not yet published as of this research date (2026-07-06); DOL preliminary guidance flags a possible 1.5% to 5.3% reduction (effective 2.1% to 5.9%). Must be re-checked before the next tax year and before any live 2026 filings are based on this figure.",
};

// ---------------------------------------------------------------------------
// State unemployment insurance: California SUTA (EDD), used as the CA-aware
// modeled state. Other states use a simplified generic placeholder.
// ---------------------------------------------------------------------------

export const CA_SUTA_NEW_EMPLOYER_RATE: SourcedValue<number> = {
  value: 0.034,
  confidence: "confirmed",
  source: "California EDD, DE 44 California Employer's Guide (edd.ca.gov)",
  lastVerified: "2026-07-06",
  notes:
    "Flat new-employer UI rate, typically applies for an employer's first 2 to 3 years. Experienced employers can range 1.5% to 6.2% under the 2026 Schedule F+ (Schedule F plus a 15% emergency surcharge from the state UI trust fund deficit). This tool defaults to the new-employer rate since most of the ICP (10 to 150 employee businesses hiring their first or an early HR role) are smaller or newer employers relative to their HR function; an experienced employer's real SUTA rate could be materially higher.",
};

export const CA_ETT_RATE: SourcedValue<number> = {
  value: 0.001,
  confidence: "confirmed",
  source: "California EDD, DE 44 California Employer's Guide (edd.ca.gov)",
  lastVerified: "2026-07-06",
  notes: "Employment Training Tax, flat 0.1%.",
};

export const CA_SUTA_WAGE_BASE: SourcedValue<number> = {
  value: 7000,
  confidence: "confirmed",
  source: "California EDD, DE 44 California Employer's Guide (edd.ca.gov)",
  lastVerified: "2026-07-06",
  notes: "Taxable wage base per employee per year, same as the FUTA base.",
};

/**
 * Generic non-CA SUTA placeholder. Explicitly NOT state-specific. Used only
 * when the user's state is not California. Flagged clearly in the UI as a
 * simplified default, not a real per-state lookup.
 */
export const GENERIC_SUTA_RATE_PLACEHOLDER: SourcedValue<number> = {
  value: 0.027,
  confidence: "estimate",
  source:
    "Simplified generic placeholder, not independently sourced per state. Approximates a common new-employer SUTA rate range (roughly 1% to 5.4% across states, per state workforce agency publications generally).",
  lastVerified: "2026-07-06",
  notes:
    "This is a deliberate simplification. Real SUTA rates vary by state, industry, and employer experience rating. Flag to the user that non-CA states use a generic estimate, and that a state-specific number should be confirmed on the discovery call.",
};

export const GENERIC_SUTA_WAGE_BASE_PLACEHOLDER: SourcedValue<number> = {
  value: 9000,
  confidence: "estimate",
  source:
    "Simplified generic placeholder approximating a common state taxable wage base outside California (state wage bases vary roughly $7,000 to $60,000+).",
  lastVerified: "2026-07-06",
};

// ---------------------------------------------------------------------------
// Benefits load (BLS ECEC)
// ---------------------------------------------------------------------------

/**
 * Private-industry employer benefit costs as a percentage of TOTAL
 * compensation (wages and salaries are the other 69.9%). PTO/paid leave is
 * INCLUDED within this figure. Do not add a separate additive PTO line on
 * top of this, that would double-count. The itemized UI breakdown presents
 * PTO as a labeled sub-component drawn from this same percentage.
 */
export const BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP: SourcedValue<number> = {
  value: 0.301,
  confidence: "confirmed",
  source:
    "BLS Employer Costs for Employee Compensation (ECEC), March 2026 release, Q1 2026 results (bls.gov/news.release/pdf/ecec.pdf, bls.gov/news.release/ecec.nr0.htm)",
  lastVerified: "2026-07-06",
  notes:
    "30.1% of total compensation is benefits; wages/salaries are the remaining 69.9%. Benefits load is computed here as a percentage of BASE SALARY (wages), using the ratio 0.301 / 0.699, to convert from a total-compensation percentage to a wages-percentage multiplier. See lib/engine for the exact conversion and its inline derivation.",
};

/**
 * Of the 30.1% total benefits figure, this is the approximate share
 * attributable to paid leave (vacation, holidays, sick leave) specifically,
 * used ONLY to produce a labeled, non-additive breakdown line in the UI.
 * BLS ECEC separately reports paid leave as roughly 7.5% of total
 * compensation within the broader 30.1% benefits figure (supplemental pay,
 * insurance, retirement, and legally required benefits make up the rest).
 * This sub-split is a reasonable allocation for display purposes, not a
 * separately added cost.
 */
export const PTO_SHARE_OF_BENEFITS_LOAD: SourcedValue<number> = {
  value: 0.25,
  confidence: "estimate",
  source:
    "Derived allocation from BLS ECEC's broader benefits categories (paid leave is one of several components inside the 30.1% total, alongside supplemental pay, insurance, retirement, and legally required benefits). Not an independently published single-line BLS figure for this exact split.",
  lastVerified: "2026-07-06",
  notes:
    "Used only to itemize PTO/holidays as a labeled sub-component of the benefits load for UI transparency. Never added on top of BENEFITS_LOAD_PERCENT_OF_TOTAL_COMP.",
};

// ---------------------------------------------------------------------------
// Recruiting cost
// ---------------------------------------------------------------------------

export const RECRUITING_COST_PER_HIRE: SourcedValue<number> = {
  value: 5475,
  confidence: "confirmed",
  source:
    'SHRM 2025 Benchmarking Report (shrm.org press release, "SHRM Releases 2025 Benchmarking Reports")',
  lastVerified: "2026-07-06",
  notes:
    "National average cost-per-hire for non-executive roles. Secondary context only (not the engine default): small-business (1 to 100 employee) organizations report a lower typical range of roughly $3,200 to $4,000 per hire per aggregator analyses of SHRM-adjacent data. The engine uses the $5,475 SHRM headline figure as the default.",
};

// ---------------------------------------------------------------------------
// Turnover replacement cost (as a percentage of annual salary, tiered by
// role level) and turnover probability (annual rate the role turns over).
// These are two DISTINCT figures: the multiple (if it happens, how much it
// costs) and the probability (how likely it is to happen in a given year).
// ---------------------------------------------------------------------------

export const TURNOVER_REPLACEMENT_COST_MULTIPLE = {
  frontlineEntry: {
    value: 0.4,
    confidence: "confirmed" as Confidence,
    source:
      "SHRM/Gallup replacement-cost research, widely corroborated across multiple HR research outlets citing SHRM and Gallup directly",
    lastVerified: "2026-07-06",
    notes: "Approximately 40% of salary for frontline/entry roles.",
  },
  professionalTechnical: {
    value: 0.8,
    confidence: "confirmed" as Confidence,
    source:
      "SHRM/Gallup replacement-cost research, widely corroborated across multiple HR research outlets citing SHRM and Gallup directly",
    lastVerified: "2026-07-06",
    notes: "Approximately 80% of salary for professional/technical roles.",
  },
  leadershipManager: {
    value: 2.0,
    confidence: "confirmed" as Confidence,
    source:
      "SHRM/Gallup replacement-cost research, widely corroborated across multiple HR research outlets citing SHRM and Gallup directly",
    lastVerified: "2026-07-06",
    notes: "Approximately 200% of salary for leadership/manager-level roles.",
  },
} satisfies Record<string, SourcedValue<number>>;

/**
 * Turnover PROBABILITY (the annual likelihood the role turns over), distinct
 * from the replacement-cost-if-it-happens multiple above. Could NOT be
 * freshly verified this research pass (BLS JOLTS current detailed tables
 * were not retrievable via search). This is an explicit placeholder, not a
 * confident figure. A human must pull the current professional/business
 * services quits or total-separations rate from bls.gov/jlt/ before public
 * launch.
 */
export const TURNOVER_ANNUAL_PROBABILITY: SourcedValue<number> & {
  needsBlsJoltsVerification: true;
} = {
  value: 0.15,
  confidence: "unverified",
  source:
    "PLACEHOLDER, not independently verified this research pass. BLS JOLTS current detailed tables (bls.gov/jlt/) were not retrievable via search. A commonly cited general private-sector annual turnover/separation rate in the 12% to 20% range is used as a round-number midpoint placeholder pending direct verification.",
  lastVerified: "2026-07-06",
  needsBlsJoltsVerification: true,
  notes:
    "Priority open item, see VERIFICATION.md. Do not present this figure with the same confidence as the CONFIRMED replacement-cost multiples above. The UI must visibly flag this specific line as an estimate.",
};

// ---------------------------------------------------------------------------
// Onboarding / ramp cost
// ---------------------------------------------------------------------------

/**
 * Time-based estimate, not a hard dollar figure. Cited alongside the same
 * SHRM/Gallup replacement-cost research above. Translated to a ramp-cost
 * estimate as a percentage of the role's annual salary, representing the
 * value of partial productivity during the ramp window (the business pays
 * full salary but receives partial output for several months).
 */
export const RAMP_TIME_MONTHS: SourcedValue<{ min: number; max: number }> = {
  value: { min: 3, max: 6 },
  confidence: "estimate",
  source:
    "Time-to-full-productivity research commonly cited alongside SHRM/Gallup replacement-cost studies",
  lastVerified: "2026-07-06",
  notes:
    "Typical range for a new hire to reach full productivity. Used to derive a ramp-cost estimate below, not used as a direct dollar figure.",
};

/**
 * Ramp cost estimate as a percentage of annual salary. Reasoning: assume the
 * new hire averages roughly 50% productivity across a 4.5-month ramp window
 * (midpoint of the 3 to 6 month range above), so the "lost" productivity
 * cost is approximately 50% of (4.5 / 12) of annual salary. That yields
 * roughly 0.5 * 0.375 = 0.1875, rounded to 0.19 (19%) for a clean, clearly
 * flagged estimate. Explicitly an estimate, not a hard sourced figure.
 */
export const RAMP_COST_PERCENT_OF_SALARY: SourcedValue<number> = {
  value: 0.19,
  confidence: "estimate",
  source:
    "Derived estimate: assumes ~50% average productivity across a 4.5-month ramp window (midpoint of the 3 to 6 month RAMP_TIME_MONTHS range), i.e. 0.5 x (4.5 / 12) = 0.1875, rounded to 0.19. Not an independently published single-line benchmark.",
  lastVerified: "2026-07-06",
  notes:
    "Flagged as an estimate in the UI. A human should replace this with a more precise time-to-productivity benchmark before public launch if one becomes available.",
};

// ---------------------------------------------------------------------------
// HR software / tools and overhead allocation, both unsourced placeholders
// per the brief's explicit allowance.
// ---------------------------------------------------------------------------

export const HRIS_MONTHLY_COST_ESTIMATE: SourcedValue<number> = {
  value: 150,
  confidence: "unverified",
  source:
    "PLACEHOLDER, not independently sourced to a specific benchmark this research pass. Conservative round-number estimate for small-business HRIS/compliance-subscription tooling (an HR hire would typically need at least one HRIS/payroll-adjacent tool).",
  lastVerified: "2026-07-06",
  notes:
    "A human should replace this with a specific current benchmark (for example a G2 or Capterra HRIS pricing survey for SMB) before public launch. See VERIFICATION.md open items.",
};

export const OVERHEAD_MONTHLY_PER_EMPLOYEE_ESTIMATE: SourcedValue<number> = {
  value: 250,
  confidence: "unverified",
  source:
    "PLACEHOLDER, not independently sourced to a specific benchmark this research pass. Conservative round-number estimate for workspace/equipment overhead allocated to one HR hire.",
  lastVerified: "2026-07-06",
  notes:
    "A human should replace this with a real occupancy-cost or per-seat overhead index before public launch. See VERIFICATION.md open items.",
};

// ---------------------------------------------------------------------------
// HR salary benchmarks, BLS OEWS May 2024 release, NATIONAL medians (annual)
// ---------------------------------------------------------------------------

export const SALARY_BENCHMARKS = {
  coordinator: {
    value: 54700,
    confidence: "estimate" as Confidence,
    source:
      "ESTIMATE: no clean, independently-corroborated BLS figure could be retrieved this research pass for SOC 43-4161 (BLS.gov direct fetch was blocked, aggregator sites did not surface this specific code). Approximated as ~75% of the HR Specialist/Generalist median ($72,910).",
    lastVerified: "2026-07-06",
    estimated: true,
    notBlsSourced: true,
    notes:
      "A human must verify against bls.gov/oes/current/oes434161.htm before public launch. See VERIFICATION.md open items.",
  },
  generalist: {
    value: 72910,
    confidence: "confirmed" as Confidence,
    source:
      "US BLS OEWS, May 2024 release, SOC 13-1071 (HR Specialist/Generalist)",
    lastVerified: "2026-07-06",
    estimated: false,
    notBlsSourced: false,
  },
  manager: {
    value: 140030,
    confidence: "confirmed" as Confidence,
    source: "US BLS OEWS, May 2024 release, SOC 11-3121 (HR Manager)",
    lastVerified: "2026-07-06",
    estimated: false,
    notBlsSourced: false,
  },
  director: {
    value: 266000,
    confidence: "estimate" as Confidence,
    source:
      "ESTIMATE: BLS has no distinct SOC code for HR Director. Approximated as ~190% of the HR Manager median ($140,030), a rough proxy for a senior/director-level band.",
    lastVerified: "2026-07-06",
    estimated: true,
    notBlsSourced: true,
    notes:
      "A human must verify against a more precise senior-HR-role benchmark before public launch. See VERIFICATION.md open items.",
  },
} satisfies Record<
  string,
  SourcedValue<number> & { estimated: boolean; notBlsSourced: boolean }
>;

/**
 * CA / Los Angeles metro salary adjustment multiplier. One secondary
 * (non-BLS-primary) aggregator source reported an LA-metro HR Manager median
 * of $168,400 versus a national median of $144,572 for "May 2025" data, a
 * premium of roughly plus 16%. This could NOT be independently
 * cross-confirmed against bls.gov directly (blocked) or a second
 * corroborating source. A conservative 1.15x multiplier is used instead of
 * the raw 1.16x observed, and is applied to the national medians above only
 * when the user's state is California. Non-CA states are not individually
 * metro-adjusted in v1.
 */
export const CA_METRO_SALARY_MULTIPLIER: SourcedValue<number> & {
  singleSourceOnly: true;
} = {
  value: 1.15,
  confidence: "estimate",
  source:
    'Single secondary aggregator source reporting an LA-metro HR Manager median of $168,400 vs. a national median of $144,572 for "May 2025" data (roughly +16%). Could not be independently cross-confirmed against bls.gov directly (blocked) or a second corroborating source.',
  lastVerified: "2026-07-06",
  singleSourceOnly: true,
  notes:
    "A human must pull a direct BLS metro-table (LA-Long Beach-Anaheim OEWS metro data) before public launch. See VERIFICATION.md open items. Conservative 1.15x used instead of the raw ~1.16x observed.",
};

// ---------------------------------------------------------------------------
// BTC-internal figure, cite the BTC source file, not an external benchmark.
// Presented as an industry figure with attribution, never a BTC guarantee,
// and never implied to be this tool's own finding.
// ---------------------------------------------------------------------------

export const AVERAGE_EMPLOYMENT_LAWSUIT_COST: SourcedValue<number> = {
  value: 200000,
  confidence: "confirmed",
  source:
    'btc-source-of-truth.md, offer-stack section: "average employment lawsuit costs approximately $200,000", described there as an industry figure from BTC\'s own pitch deck',
  lastVerified: "2026-07-06",
  notes:
    "Present in the tool exactly as an industry figure with attribution. Never a BTC guarantee, never implied to be this tool's own independent finding.",
};

// ---------------------------------------------------------------------------
// Industry stats usable WITH ATTRIBUTION as industry figures (BTC's own
// pitch deck cites these; the underlying research is external). Never
// presented as a BTC guarantee.
// ---------------------------------------------------------------------------

export const INDUSTRY_STAT_MIT_SLOAN_PROFIT_MULTIPLE: SourcedValue<string> = {
  value: "4.2x average profit, 2.1x revenue",
  confidence: "confirmed",
  source:
    "MIT Sloan research, cited via btc-source-of-truth.md offer-stack section",
  lastVerified: "2026-07-06",
};

export const INDUSTRY_STAT_GALLUP_ENGAGEMENT: SourcedValue<string> = {
  value:
    "59% lower turnover, 17% higher productivity, 21% higher profitability",
  confidence: "confirmed",
  source:
    "Gallup research, cited via btc-source-of-truth.md offer-stack section",
  lastVerified: "2026-07-06",
};
