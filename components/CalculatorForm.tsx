"use client";

import { useState } from "react";
import type { HrRoleLevel } from "@/lib/engine/types";
import type {
  CurrentHrSetup,
  IndustryBucket,
  PromptingReason,
} from "@/lib/recommendation/types";
import { resolveSalaryBenchmark } from "@/lib/engine/salaryBenchmark";
import {
  formatCurrencyThousands,
  roundUpToNearestThousand,
} from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

export interface CalculatorFormValues {
  company: string;
  headcount: number;
  state: string;
  multiState: boolean;
  industry: IndustryBucket;
  industryOther: string;
  currentHrSetup: CurrentHrSetup;
  promptingReason: PromptingReason;
  roleLevel: HrRoleLevel;
  baseSalary: number;
}

const INDUSTRY_QUICK_PICKS: { value: IndustryBucket; label: string }[] = [
  { value: "legal", label: "Legal" },
  { value: "natural_products_cpg", label: "Natural Products / CPG" },
  { value: "retail_ecommerce", label: "Retail / E-commerce" },
  { value: "professional_services", label: "Professional Services" },
  { value: "healthcare", label: "Healthcare" },
  { value: "construction_trades", label: "Construction / Trades" },
];

const ROLE_LEVELS: { value: HrRoleLevel; label: string }[] = [
  { value: "coordinator", label: "Coordinator" },
  { value: "generalist", label: "Generalist" },
  { value: "manager", label: "Manager" },
  { value: "director", label: "Director" },
];

const HR_SETUP_OPTIONS: { value: CurrentHrSetup; label: string }[] = [
  { value: "none", label: "No dedicated HR support right now" },
  {
    value: "office_manager_part_time",
    label: "An office manager or founder handles it part time",
  },
  {
    value: "outsourced_or_peo",
    label: "Already outsourced HR or a PEO",
  },
  {
    value: "hiring_in_house",
    label: "Hiring or about to hire in-house",
  },
];

const PROMPTING_REASON_OPTIONS: { value: PromptingReason; label: string }[] = [
  { value: "first_hire", label: "About to make a first HR hire" },
  { value: "role_open_a_while", label: "An HR role has been open a while" },
  {
    value: "outgrowing_informal_hr",
    label: "Headcount is outgrowing informal HR",
  },
  { value: "compliance_scare", label: "Had a compliance scare" },
  { value: "comparing_options", label: "Just comparing options" },
];

export function CalculatorForm({
  initialValues,
  onSubmit,
}: {
  initialValues: Partial<CalculatorFormValues>;
  onSubmit: (values: CalculatorFormValues) => void;
}) {
  const [company, setCompany] = useState(initialValues.company ?? "");
  const [headcountInput, setHeadcountInput] = useState(
    initialValues.headcount ? String(initialValues.headcount) : "25",
  );
  const [headcountError, setHeadcountError] = useState<string | null>(null);
  const [state, setState] = useState(initialValues.state ?? "CA");
  const [multiState, setMultiState] = useState(
    initialValues.multiState ?? false,
  );
  const [industry, setIndustry] = useState<IndustryBucket>(
    initialValues.industry ?? "professional_services",
  );
  const [industryOther, setIndustryOther] = useState("");
  const [currentHrSetup, setCurrentHrSetup] = useState<CurrentHrSetup>(
    initialValues.currentHrSetup ?? "none",
  );
  const [promptingReason, setPromptingReason] = useState<PromptingReason>(
    initialValues.promptingReason ?? "outgrowing_informal_hr",
  );
  const [roleLevel, setRoleLevel] = useState<HrRoleLevel>(
    initialValues.roleLevel ?? "generalist",
  );

  const benchmark = resolveSalaryBenchmark(roleLevel, state);
  const [baseSalary, setBaseSalary] = useState<number>(
    initialValues.baseSalary ??
      roundUpToNearestThousand(benchmark.annualSalary),
  );
  const [salaryTouched, setSalaryTouched] = useState(false);

  function handleRoleChange(next: HrRoleLevel) {
    setRoleLevel(next);
    if (!salaryTouched) {
      const nextBenchmark = resolveSalaryBenchmark(next, state);
      setBaseSalary(roundUpToNearestThousand(nextBenchmark.annualSalary));
    }
  }

  function handleStateChange(next: string) {
    setState(next);
    if (!salaryTouched) {
      const nextBenchmark = resolveSalaryBenchmark(roleLevel, next);
      setBaseSalary(roundUpToNearestThousand(nextBenchmark.annualSalary));
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsedHeadcount = Number.parseInt(headcountInput, 10);
    if (
      headcountInput.trim() === "" ||
      !Number.isFinite(parsedHeadcount) ||
      parsedHeadcount < 1
    ) {
      setHeadcountError("Enter the number of employees.");
      return;
    }
    setHeadcountError(null);
    const resolvedIndustry: IndustryBucket =
      industryOther.trim().length > 0 ? "other" : industry;
    onSubmit({
      company,
      headcount: parsedHeadcount,
      state,
      multiState,
      industry: resolvedIndustry,
      industryOther,
      currentHrSetup,
      promptingReason,
      roleLevel,
      baseSalary,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-8">
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-btc-teal">
          Your business
        </legend>

        <div>
          <label htmlFor="company" className="block text-sm font-medium">
            Company name (optional)
          </label>
          <input
            id="company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="mt-1 w-full rounded-md border border-btc-gray/30 px-3 py-2 focus:border-btc-teal"
          />
        </div>

        <div>
          <label htmlFor="headcount" className="block text-sm font-medium">
            Number of employees
          </label>
          <input
            id="headcount"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            value={headcountInput}
            onChange={(e) => {
              const next = e.target.value;
              if (/^[0-9]*$/.test(next)) {
                setHeadcountInput(next);
                if (headcountError) setHeadcountError(null);
              }
            }}
            className="mt-1 w-full rounded-md border border-btc-gray/30 px-3 py-2 focus:border-btc-teal"
          />
          {headcountError && (
            <p role="alert" className="mt-1 text-sm font-medium text-btc-gray">
              {headcountError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="state" className="block text-sm font-medium">
            Primary state of operation
          </label>
          <input
            id="state"
            type="text"
            required
            maxLength={2}
            placeholder="CA"
            value={state}
            onChange={(e) => handleStateChange(e.target.value.toUpperCase())}
            className="mt-1 w-24 rounded-md border border-btc-gray/30 px-3 py-2 uppercase focus:border-btc-teal"
          />
        </div>

        <div className="flex items-center gap-2">
          <input
            id="multiState"
            type="checkbox"
            checked={multiState}
            onChange={(e) => setMultiState(e.target.checked)}
            className="h-4 w-4"
          />
          <label htmlFor="multiState" className="text-sm">
            We operate in more than one state
          </label>
        </div>

        <div>
          <span className="block text-sm font-medium">Industry (optional)</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {INDUSTRY_QUICK_PICKS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setIndustry(opt.value);
                  setIndustryOther("");
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm",
                  industry === opt.value && industryOther === ""
                    ? "border-btc-teal bg-btc-teal text-white"
                    : "border-btc-gray/30 text-btc-gray hover:border-btc-teal",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="mt-2">
            <label htmlFor="industryOther" className="block text-sm">
              Or type your own
            </label>
            <input
              id="industryOther"
              type="text"
              value={industryOther}
              onChange={(e) => setIndustryOther(e.target.value)}
              placeholder="Other (type your own)"
              className="mt-1 w-full rounded-md border border-btc-gray/30 px-3 py-2 focus:border-btc-teal"
            />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-btc-teal">
          Where you are today
        </legend>

        <div>
          <span className="block text-sm font-medium">Current HR setup</span>
          <div className="mt-2 space-y-2">
            {HR_SETUP_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name="currentHrSetup"
                  value={opt.value}
                  checked={currentHrSetup === opt.value}
                  onChange={() => setCurrentHrSetup(opt.value)}
                  className="h-4 w-4"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-sm font-medium">
            What is prompting this
          </span>
          <div className="mt-2 space-y-2">
            {PROMPTING_REASON_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name="promptingReason"
                  value={opt.value}
                  checked={promptingReason === opt.value}
                  onChange={() => setPromptingReason(opt.value)}
                  className="h-4 w-4"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-btc-teal">
          The hire you are considering
        </legend>

        <div>
          <span className="block text-sm font-medium">HR role level</span>
          <div className="mt-2 flex flex-wrap gap-2">
            {ROLE_LEVELS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleRoleChange(opt.value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm",
                  roleLevel === opt.value
                    ? "border-btc-teal bg-btc-teal text-white"
                    : "border-btc-gray/30 text-btc-gray hover:border-btc-teal",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="baseSalary" className="block text-sm font-medium">
            Expected base salary
          </label>
          <input
            id="baseSalary"
            type="number"
            min={0}
            value={baseSalary}
            onChange={(e) => {
              setSalaryTouched(true);
              setBaseSalary(Number(e.target.value));
            }}
            className="mt-1 w-full rounded-md border border-btc-gray/30 px-3 py-2 focus:border-btc-teal"
          />
          <p className="mt-1 text-xs text-btc-gray">
            Pre-filled at{" "}
            {formatCurrencyThousands(
              roundUpToNearestThousand(benchmark.annualSalary),
            )}{" "}
            (rounded up) from {benchmark.source} (last verified{" "}
            {benchmark.lastVerified}). Editable, this is your number to adjust.
          </p>
        </div>
      </fieldset>

      <button
        type="submit"
        className="w-full rounded-md bg-btc-teal px-6 py-3 text-lg font-semibold text-white hover:opacity-90 focus-visible:outline-btc-teal"
      >
        See the true cost
      </button>
    </form>
  );
}
