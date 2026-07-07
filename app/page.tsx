import { CalculatorApp } from "@/components/CalculatorApp";
import {
  resolveChannelMode,
  parseEmailModePrefill,
} from "@/channels/resolveMode";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (typeof value === "string") usp.set(key, value);
  }

  const mode = resolveChannelMode(usp);
  // Parse prefill in both modes so calculator_viewed can carry any identifying
  // params present. Auto-run and ungated reveal still only apply in email mode
  // (enforced in CalculatorApp), so a stray param on a paid link cannot skip
  // the gate.
  const prefill = parseEmailModePrefill(usp);

  return <CalculatorApp mode={mode} emailPrefill={prefill} />;
}
