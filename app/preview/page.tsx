import Link from "next/link";

/**
 * app/preview/page.tsx
 *
 * Local preview / QA mode. Lets a human open the tool in every channel
 * configuration with seeded example data, to QA end to end without sending
 * real traffic. Required per the brief, not optional.
 */

const SCENARIOS: { label: string; href: string; note: string }[] = [
  {
    label: "Paid mode, anonymous, no params",
    href: "/?mode=paid",
    note: "Default anonymous visitor. Fills out the form themselves, hits the single email gate at the full result.",
  },
  {
    label: "Paid mode, default with no mode param at all",
    href: "/",
    note: "Confirms paid mode is the true default for any visitor with no firmographic params.",
  },
  {
    label: "Email mode, pre-filled, CA legal niche, 45 employees",
    href: "/?mode=email&company=Acme+Law+Group&industry=legal&state=CA&size=45&role=generalist",
    note: "Simulates a cold-email click with known firmographics. Should show an instant, ungated preliminary result path once the form (pre-filled) is submitted.",
  },
  {
    label: "Email mode, pre-filled, CPG niche, multi-state",
    href: "/?mode=email&company=Sunrise+Naturals&industry=natural_products_cpg&state=CA&size=90&role=manager",
    note: "Niche-aware messaging should appear (natural products / CPG).",
  },
  {
    label: "Tiny headcount edge case (5 employees, first hire)",
    href: "/?mode=email&company=Tiny+Co&industry=other&state=TX&size=5&role=coordinator",
    note: "Edge case: very small headcount, non-CA state, coordinator role (uses the estimated, not-BLS-sourced salary benchmark).",
  },
  {
    label: "Large headcount, honest in-house verdict path",
    href: "/?mode=email&company=Big+Multistate+Co&industry=professional_services&state=CA&size=400&role=director",
    note: 'To reach the honest in_house_may_be_right verdict in the demo, also select "Hiring or about to hire in-house" as the current HR setup once the form loads. Proves the tool is not rigged to always favor outsourcing.',
  },
  {
    label: "Generic industry bucket, no niche messaging",
    href: "/?mode=email&company=Acme+Retail&industry=retail_ecommerce&state=NY&size=60&role=generalist",
    note: "Generic bucket should show standard categorization only, no niche-specific claim.",
  },
];

export default function PreviewPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-bold text-btc-teal">
        Local preview and seeded scenarios
      </h1>
      <p className="mt-2 text-sm text-btc-gray">
        For internal QA only. Exercises both channel modes end to end without
        sending real traffic. The webhook logs to the console instead of
        sending, unless NEXT_PUBLIC_CALCULATOR_WEBHOOK_URL is set to a real test
        endpoint in your local environment.
      </p>
      <ul className="mt-8 space-y-4">
        {SCENARIOS.map((s) => (
          <li key={s.href} className="rounded-md border border-btc-gray/20 p-4">
            <Link
              href={s.href}
              className="font-semibold text-btc-teal underline"
            >
              {s.label}
            </Link>
            <p className="mt-1 text-sm text-btc-gray">{s.note}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
