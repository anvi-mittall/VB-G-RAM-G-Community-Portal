// Wage calculation shared by the browser (wage calculator page) and the tests.
export const DEFAULT_DAILY_WAGE = 300; // demo value only - use the rate notified for your state
export const MAX_DAYS = 125;
export function calculateWages({ days, dailyWage, deduction = 0 }) {
  const d = Number(days), w = Number(dailyWage), cut = Number(deduction) || 0;
  if (!Number.isInteger(d) || d < 1 || d > MAX_DAYS) return { ok: false, error: `Days must be a whole number from 1 to ${MAX_DAYS}.` };
  if (!Number.isFinite(w) || w <= 0 || w > 5000) return { ok: false, error: 'Enter a daily wage between 1 and 5000.' };
  if (!Number.isFinite(cut) || cut < 0) return { ok: false, error: 'Deduction cannot be negative.' };
  const gross = d * w;
  if (cut > gross) return { ok: false, error: 'Deduction cannot be more than the total wage.' };
  return { ok: true, days: d, dailyWage: w, gross, deduction: cut, net: gross - cut, perWeek: w * 6 };
}
