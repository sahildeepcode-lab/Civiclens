let counter = 0;

export const uid = (prefix = 'id'): string => {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 8)}`;
};

export const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, n));
