/**
 * lib/utils/cn.ts
 * Tiny classname joiner, no external dependency needed for this project's scope.
 */
export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}
