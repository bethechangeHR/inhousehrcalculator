/**
 * lib/personalization.ts
 *
 * Accurate-or-omit result-page greeting. If a name and/or company was passed
 * through the link, greet with it. If neither is present, return null and the
 * UI shows no greeting at all, never a broken token or a guessed name.
 *
 * This is presentation only. The RESULT itself is firmographic and does not
 * change based on the greeting. The tool never scrapes LinkedIn; any
 * linkedin_url is pass-through logging handled elsewhere.
 */

export interface PersonalizationInput {
  name?: string;
  company?: string;
}

export function buildPersonalizedIntro(
  input: PersonalizationInput,
): string | null {
  const name = input.name?.trim();
  const company = input.company?.trim();

  if (name && company) {
    return `Hi ${name}, here is ${company}'s number.`;
  }
  if (name) {
    return `Hi ${name}, here is your number.`;
  }
  if (company) {
    return `Here is ${company}'s number.`;
  }
  return null;
}
