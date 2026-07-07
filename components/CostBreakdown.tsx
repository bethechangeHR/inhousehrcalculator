"use client";

import { useState } from "react";
import type { EngineResult } from "@/lib/engine/types";
import { formatCurrency, formatCurrencyPrecise } from "@/lib/utils/format";
import { ConfidenceBadge } from "@/components/ConfidenceBadge";

function Row({
  label,
  amount,
  confidence,
  source,
  indent = false,
  oneTime = false,
}: {
  label: string;
  amount: number;
  confidence: "confirmed" | "estimate" | "unverified";
  source: string;
  indent?: boolean;
  oneTime?: boolean;
}) {
  return (
    <div
      className={
        "flex flex-col gap-1 border-b border-btc-gray/10 py-3 sm:flex-row sm:items-center sm:justify-between" +
        (indent ? " pl-6 opacity-80" : "")
      }
    >
      <div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{label}</span>
          <ConfidenceBadge confidence={confidence} />
        </div>
        <p className="mt-0.5 text-xs text-btc-gray">{source}</p>
      </div>
      <div className="text-right font-semibold">
        {formatCurrencyPrecise(amount)}
        <span className="ml-1 text-xs font-normal text-btc-gray">
          {oneTime ? " one-time" : "/yr"}
        </span>
      </div>
    </div>
  );
}

export function CostBreakdown({ result }: { result: EngineResult }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-btc-gray/20 p-6">
      <div className="flex flex-col items-center text-center">
        <p className="text-sm uppercase tracking-wide text-btc-gray">
          Fully-loaded cost of this one hire, year one
        </p>
        <p className="mt-2 text-4xl font-bold text-btc-teal sm:text-5xl">
          {formatCurrency(result.totalYearOneCost)}
        </p>
        <p className="mt-2 text-sm text-btc-gray">
          {formatCurrency(result.totalAnnualRecurringCost)}/year (
          {formatCurrency(result.totalMonthlyCost)}/month) ongoing from year
          two, once the one-time hiring costs below are behind you.
        </p>
      </div>

      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="mt-6 w-full rounded-md border border-btc-teal px-4 py-2 text-sm font-medium text-btc-teal hover:bg-btc-teal/5"
        aria-expanded={expanded}
      >
        {expanded
          ? "Hide the itemized breakdown"
          : "See the itemized breakdown"}
      </button>

      {expanded && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-btc-teal">
            Ongoing, every year this hire is employed
          </p>
          <Row
            label={result.baseSalary.label}
            amount={result.baseSalary.annualAmount}
            confidence={result.baseSalary.confidence}
            source={result.baseSalary.source}
          />
          <Row
            label="Employer payroll taxes (FICA, FUTA, state unemployment)"
            amount={result.employerPayrollTaxes.total}
            confidence="confirmed"
            source="See breakdown below"
          />
          <Row
            label={result.employerPayrollTaxes.ficaSocialSecurity.label}
            amount={result.employerPayrollTaxes.ficaSocialSecurity.annualAmount}
            confidence={
              result.employerPayrollTaxes.ficaSocialSecurity.confidence
            }
            source={result.employerPayrollTaxes.ficaSocialSecurity.source}
            indent
          />
          <Row
            label={result.employerPayrollTaxes.ficaMedicare.label}
            amount={result.employerPayrollTaxes.ficaMedicare.annualAmount}
            confidence={result.employerPayrollTaxes.ficaMedicare.confidence}
            source={result.employerPayrollTaxes.ficaMedicare.source}
            indent
          />
          <Row
            label={result.employerPayrollTaxes.futa.label}
            amount={result.employerPayrollTaxes.futa.annualAmount}
            confidence={result.employerPayrollTaxes.futa.confidence}
            source={result.employerPayrollTaxes.futa.source}
            indent
          />
          <Row
            label={result.employerPayrollTaxes.suta.label}
            amount={result.employerPayrollTaxes.suta.annualAmount}
            confidence={result.employerPayrollTaxes.suta.confidence}
            source={result.employerPayrollTaxes.suta.source}
            indent
          />
          <Row
            label={result.benefitsLoad.label}
            amount={result.benefitsLoad.annualAmount}
            confidence={result.benefitsLoad.confidence}
            source={result.benefitsLoad.source}
          />
          <Row
            label={result.ptoCoverageInfo.label}
            amount={result.ptoCoverageInfo.annualAmount}
            confidence={result.ptoCoverageInfo.confidence}
            source={result.ptoCoverageInfo.source}
            indent
          />
          <Row
            label={result.hrisCost.label}
            amount={result.hrisCost.annualAmount}
            confidence={result.hrisCost.confidence}
            source={result.hrisCost.source}
          />
          <Row
            label={result.turnoverRiskCost.label}
            amount={result.turnoverRiskCost.annualAmount}
            confidence={result.turnoverRiskCost.confidence}
            source={`${(result.turnoverRiskCost.annualProbability * 100).toFixed(0)}% annual probability x ${(result.turnoverRiskCost.replacementMultiple * 100).toFixed(0)}% of salary if it happens. ${result.turnoverRiskCost.source}`}
          />

          <p className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-btc-teal">
            One-time, year one only
          </p>
          <Row
            label={result.recruitingCost.label}
            amount={result.recruitingCost.annualAmount}
            confidence={result.recruitingCost.confidence}
            source={result.recruitingCost.source}
            oneTime
          />
          <Row
            label={result.rampCost.label}
            amount={result.rampCost.annualAmount}
            confidence={result.rampCost.confidence}
            source={result.rampCost.source}
            oneTime
          />
          <Row
            label={result.equipmentSetupCost.label}
            amount={result.equipmentSetupCost.annualAmount}
            confidence={result.equipmentSetupCost.confidence}
            source={result.equipmentSetupCost.source}
            oneTime
          />

          <p className="mt-3 text-xs text-btc-gray">
            The line marked &quot;of which, paid time off&quot; is already
            included inside the benefits load above. It is shown separately for
            transparency and is not an additional cost. Recruiting, ramp, and
            equipment setup are incurred once, in the year this hire is made,
            not every year after.
          </p>
        </div>
      )}
    </div>
  );
}
