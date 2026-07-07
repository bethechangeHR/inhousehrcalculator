/**
 * lib/engine/payrollTaxes.ts
 *
 * Employer payroll tax lines: FICA (Social Security + Medicare), FUTA, and
 * state SUTA (California modeled explicitly, other states use a simplified
 * generic placeholder, clearly flagged as such). All rates and wage bases
 * are imported from data/assumptions.ts, never inlined here.
 */

import type { CostLineItem } from "./types";
import {
  FICA_SOCIAL_SECURITY_RATE,
  FICA_SOCIAL_SECURITY_WAGE_BASE_2026,
  FICA_MEDICARE_RATE,
  FUTA_EFFECTIVE_RATE_STANDARD,
  FUTA_CA_EFFECTIVE_RATE_2025,
  FUTA_WAGE_BASE,
  CA_SUTA_NEW_EMPLOYER_RATE,
  CA_ETT_RATE,
  CA_SUTA_WAGE_BASE,
  GENERIC_SUTA_RATE_PLACEHOLDER,
  GENERIC_SUTA_WAGE_BASE_PLACEHOLDER,
} from "@/data/assumptions";

export interface PayrollTaxesResult {
  ficaSocialSecurity: CostLineItem;
  ficaMedicare: CostLineItem;
  futa: CostLineItem;
  suta: CostLineItem;
  total: number;
}

function isCalifornia(state: string): boolean {
  return state.trim().toUpperCase() === "CA";
}

export function calculatePayrollTaxes(
  baseSalary: number,
  state: string,
): PayrollTaxesResult {
  // FICA Social Security: 6.2% up to the annual wage base, per employee.
  const ssTaxableWages = Math.min(
    baseSalary,
    FICA_SOCIAL_SECURITY_WAGE_BASE_2026.value,
  );
  const ficaSocialSecurity: CostLineItem = {
    label: "FICA, Social Security (employer share)",
    annualAmount: ssTaxableWages * FICA_SOCIAL_SECURITY_RATE.value,
    confidence: FICA_SOCIAL_SECURITY_RATE.confidence,
    source: FICA_SOCIAL_SECURITY_RATE.source,
  };

  // FICA Medicare: 1.45%, uncapped.
  const ficaMedicare: CostLineItem = {
    label: "FICA, Medicare (employer share)",
    annualAmount: baseSalary * FICA_MEDICARE_RATE.value,
    confidence: FICA_MEDICARE_RATE.confidence,
    source: FICA_MEDICARE_RATE.source,
  };

  // FUTA: first $7,000 of wages, CA uses the confirmed 2025 credit-reduction
  // effective rate (flagged pendingUpdate for 2026), all other states use
  // the standard effective rate.
  const futaTaxableWages = Math.min(baseSalary, FUTA_WAGE_BASE.value);
  const ca = isCalifornia(state);
  const futaRate = ca
    ? FUTA_CA_EFFECTIVE_RATE_2025.value
    : FUTA_EFFECTIVE_RATE_STANDARD.value;
  const futa: CostLineItem = {
    label: ca
      ? "FUTA (California credit-reduction rate)"
      : "FUTA (standard rate)",
    annualAmount: futaTaxableWages * futaRate,
    confidence: ca
      ? FUTA_CA_EFFECTIVE_RATE_2025.confidence
      : FUTA_EFFECTIVE_RATE_STANDARD.confidence,
    source: ca
      ? FUTA_CA_EFFECTIVE_RATE_2025.source
      : FUTA_EFFECTIVE_RATE_STANDARD.source,
  };

  // SUTA: CA modeled explicitly (new-employer UI rate + ETT on the CA wage
  // base). Non-CA uses a simplified generic placeholder, flagged estimate.
  let suta: CostLineItem;
  if (ca) {
    const sutaTaxableWages = Math.min(baseSalary, CA_SUTA_WAGE_BASE.value);
    const rate = CA_SUTA_NEW_EMPLOYER_RATE.value + CA_ETT_RATE.value;
    suta = {
      label: "California SUTA (new-employer UI rate) + ETT",
      annualAmount: sutaTaxableWages * rate,
      confidence: CA_SUTA_NEW_EMPLOYER_RATE.confidence,
      source: CA_SUTA_NEW_EMPLOYER_RATE.source,
    };
  } else {
    const sutaTaxableWages = Math.min(
      baseSalary,
      GENERIC_SUTA_WAGE_BASE_PLACEHOLDER.value,
    );
    suta = {
      label:
        "State unemployment insurance (generic estimate, not state-specific)",
      annualAmount: sutaTaxableWages * GENERIC_SUTA_RATE_PLACEHOLDER.value,
      confidence: GENERIC_SUTA_RATE_PLACEHOLDER.confidence,
      source: GENERIC_SUTA_RATE_PLACEHOLDER.source,
    };
  }

  const total =
    ficaSocialSecurity.annualAmount +
    ficaMedicare.annualAmount +
    futa.annualAmount +
    suta.annualAmount;

  return { ficaSocialSecurity, ficaMedicare, futa, suta, total };
}
