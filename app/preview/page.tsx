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
    note: "Simulates a cold-email click with known firmographics and a headcount, so the result computes and shows instantly on load, no form, no button press.",
  },
  {
    label: "Email mode, personalized (name + LinkedIn pass-through)",
    href: "/?mode=email&company=Acme+Law+Group&industry=legal&state=CA&size=45&role=generalist&name=Dana+Lee&linkedin_url=https%3A%2F%2Flinkedin.com%2Fin%2Fdanalee",
    note: 'Same as above, plus name and linkedin_url. Result page should greet "Hi Dana Lee, here is Acme Law Group\'s number." linkedin_url is pass-through logging only, never scraped.',
  },
  {
    label: "Email mode, insufficient params, degrades to form",
    href: "/?mode=email&company=Acme+Law+Group&industry=legal",
    note: "No size (headcount) param, so auto-run does not fire. Should show the pre-filled form instead of a result built on pure defaults.",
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
    href: "/?mode=paid&company=Big+Multistate+Co&industry=professional_services&state=CA&size=400&role=director",
    note: 'Uses paid mode (not email) so the form still shows even with a headcount pre-filled, since email mode with a size param now auto-runs straight to the result. Select "Hiring or about to hire in-house" as the current HR setup, then submit, to reach the honest in_house_may_be_right verdict. Proves the tool is not rigged to always favor outsourcing.',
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
