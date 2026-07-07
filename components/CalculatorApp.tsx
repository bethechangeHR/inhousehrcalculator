"use client";

import { useState } from "react";
import { calculateInHouseCost } from "@/lib/engine";
import { buildRecommendation } from "@/lib/recommendation";
import type { EngineResult } from "@/lib/engine/types";
import type { RecommendationResult } from "@/lib/recommendation/types";
import type { ChannelMode, EmailModePrefill } from "@/channels/types";
import { fireCalculatorCompletedWebhook } from "@/channels/webhook";
import { trackCalculatorCompleted } from "@/channels/pixel";
import {
  CalculatorForm,
  type CalculatorFormValues,
} from "@/components/CalculatorForm";
import { CostBreakdown } from "@/components/CostBreakdown";
import { RecommendationDisplay } from "@/components/RecommendationDisplay";
import { EmailGate } from "@/components/EmailGate";
import { Logo } from "@/components/Logo";

type Stage = "form" | "gate" | "result";

export function CalculatorApp({
  mode,
  emailPrefill,
}: {
  mode: ChannelMode;
  emailPrefill?: EmailModePrefill;
}) {
  // Email mode shows a preliminary result instantly, ungated. Paid mode
  // gates the full result behind a single email field.
  const [stage, setStage] = useState<Stage>("form");
  const [formValues, setFormValues] = useState<CalculatorFormValues | null>(
    null,
  );
  const [engineResult, setEngineResult] = useState<EngineResult | null>(null);
  const [recommendation, setRecommendation] =
    useState<RecommendationResult | null>(null);
  const [capturedEmail, setCapturedEmail] = useState<string | null>(null);

  function handleFormSubmit(values: CalculatorFormValues) {
    const result = calculateInHouseCost({
      baseSalary: values.baseSalary,
      state: values.state,
      roleLevel: values.roleLevel,
      headcount: values.headcount,
    });
    const rec = buildRecommendation({
      engineResult: result,
      headcount: values.headcount,
      state: values.state,
      multiState: values.multiState,
      industry: values.industry,
      currentHrSetup: values.currentHrSetup,
      promptingReason: values.promptingReason,
      roleLevel: values.roleLevel,
    });

    setFormValues(values);
    setEngineResult(result);
    setRecommendation(rec);

    if (mode === "email") {
      // Ungated instant preliminary reveal, per btc-kb-lead-magnets.md
      // section 1 and 3: BTC already has this contact's email on file.
      setStage("result");
      void fireEmailModeCompletion(result, rec, values);
    } else {
      setStage("gate");
    }
  }

  async function handleEmailUnlock(email: string, phone?: string) {
    setCapturedEmail(email);
    setStage("result");

    if (!formValues || !engineResult || !recommendation) return;

    await fireCalculatorCompletedWebhook({
      mode,
      timestamp: new Date().toISOString(),
      company: formValues.company || undefined,
      email,
      phone,
      headcount: formValues.headcount,
      state: formValues.state,
      multiState: formValues.multiState,
      industry: formValues.industry,
      roleLevel: formValues.roleLevel,
      baseSalary: formValues.baseSalary,
      totalAnnualCost: engineResult.totalAnnualCost,
      totalMonthlyCost: engineResult.totalMonthlyCost,
      verdict: recommendation.verdict,
      speedToLead: { enabled: mode === "paid", smsOptIn: Boolean(phone) },
    });
    trackCalculatorCompleted();
  }

  // Email mode fires the webhook immediately on the instant preliminary
  // reveal, using the pre-filled contact context. It does not re-ask for an
  // email BTC already has on file (email/phone are captured later, at a
  // higher-intent step, handled separately from this instant-reveal event).
  async function fireEmailModeCompletion(
    result: EngineResult,
    rec: RecommendationResult,
    values: CalculatorFormValues,
  ) {
    await fireCalculatorCompletedWebhook({
      mode,
      timestamp: new Date().toISOString(),
      company: values.company || undefined,
      email: capturedEmail ?? "on-file@prefilled.contact",
      headcount: values.headcount,
      state: values.state,
      multiState: values.multiState,
      industry: values.industry,
      roleLevel: values.roleLevel,
      baseSalary: values.baseSalary,
      totalAnnualCost: result.totalAnnualCost,
      totalMonthlyCost: result.totalMonthlyCost,
      verdict: rec.verdict,
      speedToLead: { enabled: false, smsOptIn: false },
    });
    trackCalculatorCompleted();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 flex justify-center">
        <Logo variant="color" height={48} />
      </div>

      <h1 className="text-center text-2xl font-bold sm:text-3xl">
        What does one in-house HR hire really cost?
      </h1>
      <p className="mx-auto mt-3 max-w-xl text-center text-btc-gray">
        A fully-loaded, itemized, sourced answer in under a minute. Then the
        honest case for what a boutique HR team covers that one hire cannot.
      </p>

      {stage === "form" && (
        <div className="mt-10">
          <CalculatorForm
            initialValues={{
              company: emailPrefill?.company,
              headcount: emailPrefill?.size,
              state: emailPrefill?.state,
              industry: emailPrefill?.industry,
              roleLevel: emailPrefill?.role,
            }}
            onSubmit={handleFormSubmit}
          />
        </div>
      )}

      {stage === "gate" && (
        <div className="mt-10">
          <EmailGate onUnlock={handleEmailUnlock} showPhoneField />
        </div>
      )}

      {stage === "result" && engineResult && recommendation && (
        <div className="mt-10">
          <CostBreakdown result={engineResult} />
          <RecommendationDisplay recommendation={recommendation} />
        </div>
      )}
    </div>
  );
}
