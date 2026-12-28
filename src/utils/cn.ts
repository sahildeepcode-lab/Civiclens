import type { ClassValue } from './types';

/** Tiny clsx-style joiner: keeps truthy strings, drops falsy values. */
export function cn(...inputs: ClassValue[]): string {
  const out: string[] = [];
  for (const input of inputs) {
    if (!input) continue;
    if (typeof input === 'string') out.push(input);
    else if (Array.isArray(input)) {
      const joined = cn(...input);
      if (joined) out.push(joined);
    } else {
      for (const [key, val] of Object.entries(input)) if (val) out.push(key);
    }
  }
  return out.join(' ');
}
