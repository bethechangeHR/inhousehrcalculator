import type { RecommendationResult } from "@/lib/recommendation/types";
import { ComplianceDisclaimer } from "@/components/ComplianceDisclaimer";

export function RecommendationDisplay({
  recommendation,
}: {
  recommendation: RecommendationResult;
}) {
  return (
    <div className="mx-auto mt-10 max-w-2xl space-y-8">
      <div className="rounded-lg border-2 border-btc-teal bg-btc-teal/5 p-6">
        <h2 className="text-xl font-bold text-btc-teal">
          {recommendation.verdictHeadline}
        </h2>
        <p className="mt-3 text-btc-gray">
          {recommendation.verdictExplanation}
        </p>
      </div>

      {recommendation.nicheMessaging && (
        <p className="rounded-md border border-btc-gold/40 bg-btc-gold/5 px-4 py-3 text-sm">
          {recommendation.nicheMessaging}
        </p>
      )}

      <div>
        <h3 className="text-lg font-semibold text-btc-teal">
          What a boutique HR team covers that one hire cannot
        </h3>
        <ul className="mt-3 space-y-2">
          {recommendation.capabilityContrast.map((item) => (
            <li key={item} className="flex gap-2 text-sm">
              <span aria-hidden="true" className="text-btc-teal">
                &#8226;
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-btc-teal">
          Risk areas worth naming
        </h3>
        <ul className="mt-3 space-y-2">
          {recommendation.riskAreas.map((item) => (
            <li key={item} className="flex gap-2 text-sm">
              <span aria-hidden="true" className="text-btc-teal">
                &#8226;
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-btc-gray/20 p-6">
        <h3 className="text-lg font-semibold text-btc-teal">
          {recommendation.proofLine.headline}
        </h3>
        <p className="mt-2 text-sm text-btc-gray">
          {recommendation.proofLine.detail}
        </p>
        <p className="mt-2 text-xs text-btc-gray">
          Source: {recommendation.proofLine.source}
        </p>
      </div>

      <ComplianceDisclaimer text={recommendation.complianceDisclaimer} />

      <a
        href={recommendation.ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full rounded-md bg-btc-teal px-6 py-4 text-center text-lg font-semibold text-white hover:opacity-90 focus-visible:outline-btc-teal"
      >
        {recommendation.ctaText}
      </a>
    </div>
  );
}
