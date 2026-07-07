import { buildPersonalizedIntro } from "@/lib/personalization";

/**
 * PersonalizedIntro
 *
 * Accurate-or-omit greeting on the result page. Renders nothing when neither
 * name nor company was passed, so there is never a broken token or a guessed
 * name.
 */
export function PersonalizedIntro({
  name,
  company,
}: {
  name?: string;
  company?: string;
}) {
  const intro = buildPersonalizedIntro({ name, company });
  if (!intro) return null;

  return (
    <p className="text-center text-lg font-semibold text-btc-teal">{intro}</p>
  );
}
