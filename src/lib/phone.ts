/**
 * Normalise a UAE phone number to digits starting with 971, as wa.me needs.
 * Accepts "050 123 4567", "+971 50 123 4567", "00971501234567", "971501234567", "501234567".
 * Returns null if it does not look like a UAE number.
 */
export function normalizeUaePhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00971")) d = d.slice(2);
  else if (d.startsWith("0")) d = `971${d.slice(1)}`;
  else if (!d.startsWith("971") && (d.length === 8 || d.length === 9)) d = `971${d}`;
  // Mobile: 971 5X XXX XXXX (12 digits). Landline: 971 2/3/4/6/7/9 XXX XXXX (11 digits).
  if (/^9715\d{8}$/.test(d) || /^971[234679]\d{7}$/.test(d)) return d;
  return null;
}

/** "+971 50 123 4567" for display. Falls back to the input if it cannot be normalised. */
export function formatUaePhone(input: string): string {
  const d = normalizeUaePhone(input);
  if (!d) return input;
  const rest = d.slice(3);
  return rest.length === 9
    ? `+971 ${rest.slice(0, 2)} ${rest.slice(2, 5)} ${rest.slice(5)}`
    : `+971 ${rest.slice(0, 1)} ${rest.slice(1, 4)} ${rest.slice(4)}`;
}
