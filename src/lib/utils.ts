/**
 * Simple utility to combine class names cleanly without needing extra heavy dependencies.
 */
export function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

