import { cn } from "@/lib/utils/cn";

type Confidence = "confirmed" | "estimate" | "unverified";

const LABELS: Record<Confidence, string> = {
  confirmed: "Sourced",
  estimate: "Estimate",
  unverified: "Unverified, placeholder",
};

/**
 * Visual distinction between CONFIRMED, ESTIMATE, and UNVERIFIED figures.
 * Per the brand rule, urgency/risk is carried by weight and shading, not by
 * a new hue, so all three states stay within the teal/gray/gold palette:
 * confirmed is solid teal, estimate is teal outline, unverified is gray
 * outline with a bold label, distinguished by weight and fill, not color.
 */
export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        confidence === "confirmed" && "border-btc-teal bg-btc-teal text-white",
        confidence === "estimate" && "border-btc-teal text-btc-teal bg-white",
        confidence === "unverified" &&
          "border-btc-gray text-btc-gray bg-white font-semibold",
      )}
    >
      {LABELS[confidence]}
    </span>
  );
}
