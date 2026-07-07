"use client";

import { useEffect, useRef, useState } from "react";
import { calculateInHouseCost } from "@/lib/engine";
import { resolveSalaryBenchmark } from "@/lib/engine/salaryBenchmark";
import { roundUpToNearestThousand } from "@/lib/utils/format";
import { buildRecommendation } from "@/lib/recommendation";
import type { EngineResult } from "@/lib/engine/types";
import type { RecommendationResult } from "@/lib/recommendation/types";
import type { ChannelMode, EmailModePrefill } from "@/channels/types";
import { canAutoRun } from "@/channels/resolveMode";
import {
  fireCalculatorCompletedWebhook,
  fireCalculatorViewedWebhook,
  fireBreakdownRequestedWebhook,
} from "@/channels/webhook";
import {
  trackCalculatorViewed,
  trackCalculatorCompleted,
} from "@/channels/pixel";
import {
  CalculatorForm,
  type CalculatorFormValues,
} from "@/components/CalculatorForm";
import { CostBreakdown } from "@/components/CostBreakdown";
import { RecommendationDisplay } from "@/components/RecommendationDisplay";
import { PersonalizedIntro } from "@/components/PersonalizedIntro";
import { SendBreakdown } from "@/components/SendBreakdown";
import { EmailGate } from "@/components/EmailGate";
import { Logo } from "@/components/Logo";

type Stage = "form" | "gate" | "result";

const ON_FILE_EMAIL = "on-file@prefilled.contact";

function runCalculation(values: CalculatorFormValues): {
  result: EngineResult;
  rec: RecommendationResult;
} {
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
  return { result, rec };
}

// Builds a full set of form values from an email-mode prefill, filling any
// param that was not passed with the same sourced defaults the form uses. This
// is what makes an instant, no-interaction result possible while degrading
// gracefully on the fields the link did not include.
function valuesFromPrefill(prefill: EmailModePrefill): CalculatorFormValues {
  const state = prefill.state?.toUpperCase() || "CA";
  const roleLevel = prefill.role ?? "generalist";
  const headcount = prefill.size ?? 25;
  const benchmark = resolveSalaryBenchmark(roleLevel, state);
  return {
    company: prefill.company ?? "",
    headcount,
    state,
    multiState: false,
    industry: prefill.industry ?? "professional_services",
    industryOther: "",
    currentHrSetup: "none",
    promptingReason: "outgrowing_informal_hr",
    roleLevel,
    baseSalary: roundUpToNearestThousand(benchmark.annualSalary),
  };
}

export function CalculatorApp({
  mode,
  emailPrefill,
}: {
  mode: ChannelMode;
  emailPrefill?: EmailModePrefill;
}) {
  const autoRan = mode === "email" && canAutoRun(emailPrefill);

  const [stage, setStage] = useState<Stage>("form");
  const [formValues, setFormValues] = useState<CalculatorFormValues | null>(
    null,
  );
  const [engineResult, setEngineResult] = useState<EngineResult | null>(null);
  const [recommendation, setRecommendation] =
    useState<RecommendationResult | null>(null);
  const [capturedEmail, setCapturedEmail] = useState<string | null>(null);
  const viewedFired = useRef(false);
  const didAutoRun = useRef(false);

  // Fire calculator_viewed once on load, in a tracked session, with whatever
  // identifying params are present. A click alone is an interest signal, so it
  // is logged even if the visitor never fills the form or books. Never gated.
  useEffect(() => {
    if (viewedFired.current) return;
    viewedFired.current = true;
    void fireCalculatorViewedWebhook({
      mode,
      timestamp: new Date().toISOString(),
      company: emailPrefill?.company,
      name: emailPrefill?.name,
      linkedinUrl: emailPrefill?.linkedinUrl,
      industry: emailPrefill?.industry,
      state: emailPrefill?.state,
      size: emailPrefill?.size,
      role: emailPrefill?.role,
      autoRan,
    });
    trackCalculatorViewed();
  }, [mode, emailPrefill, autoRan]);

  // Email mode with enough params: compute and show the result instantly on
  // load, no form, no button press, ungated (BTC already has this contact's
  // email). If params are insufficient, this does not run and the pre-filled
  // form is shown instead.
  useEffect(() => {
    if (!autoRan || didAutoRun.current || !emailPrefill) return;
    didAutoRun.current = true;
    const values = valuesFromPrefill(emailPrefill);
    const { result, rec } = runCalculation(values);
    setFormValues(values);
    setEngineResult(result);
    setRecommendation(rec);
    setStage("result");
    void fireEmailModeCompletion(result, rec, values);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoRan, emailPrefill]);

  function handleFormSubmit(values: CalculatorFormValues) {
    const { result, rec } = runCalculation(values);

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
      name: emailPrefill?.name,
      linkedinUrl: emailPrefill?.linkedinUrl,
      headcount: formValues.headcount,
      state: formValues.state,
      multiState: formValues.multiState,
      industry: formValues.industry,
      roleLevel: formValues.roleLevel,
      baseSalary: formValues.baseSalary,
      totalYearOneCost: engineResult.totalYearOneCost,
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
      email: capturedEmail ?? ON_FILE_EMAIL,
      name: emailPrefill?.name,
      linkedinUrl: emailPrefill?.linkedinUrl,
      headcount: values.headcount,
      state: values.state,
      multiState: values.multiState,
      industry: values.industry,
      roleLevel: values.roleLevel,
      baseSalary: values.baseSalary,
      totalYearOneCost: result.totalYearOneCost,
      totalMonthlyCost: result.totalMonthlyCost,
      verdict: rec.verdict,
      speedToLead: { enabled: false, smsOptIn: false },
    });
    trackCalculatorCompleted();
  }

  function handleBreakdownRequest(email: string) {
    if (!engineResult || !recommendation) return;
    void fireBreakdownRequestedWebhook({
      mode,
      timestamp: new Date().toISOString(),
      email,
      company: formValues?.company || emailPrefill?.company,
      name: emailPrefill?.name,
      verdict: recommendation.verdict,
      totalYearOneCost: engineResult.totalYearOneCost,
    });
  }

  // Email on file for the secondary send: a captured paid-mode email, or the
  // known-contact placeholder in email mode. Email mode contacts are ungated,
  // so the send goes out to their on-file address without re-asking.
  const breakdownOnFileEmail =
    capturedEmail ?? (mode === "email" ? ON_FILE_EMAIL : undefined);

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
        <div className="mt-10 space-y-6">
          <PersonalizedIntro
            name={emailPrefill?.name}
            company={formValues?.company || emailPrefill?.company}
          />
          <CostBreakdown result={engineResult} />
          <RecommendationDisplay recommendation={recommendation} />
          <SendBreakdown
            onFileEmail={breakdownOnFileEmail}
            onRequest={handleBreakdownRequest}
          />
        </div>
      )}
    </div>
  );
}
