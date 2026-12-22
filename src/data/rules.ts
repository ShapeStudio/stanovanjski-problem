// Banka Slovenije macroprudential limits on household lending, in force since 1 July 2023.
// Source: https://www.bsi.si/sl/financna-stabilnost/makrobonitetni-instrumenti/makrobonitetne-omejitve-kreditiranja-prebivalstva-veljavno-od-1-julija-2023-dalje

/**
 * Amount that must remain each month after all instalments, per borrower ("znesek minimalne
 * kreditne sposobnosti"). Banka Slovenije raised it from 745 to 840 EUR with effect from
 * 1 January 2027 (Uradni list RS, št. 2015/26); each entry applies from its date on.
 */
export const MIN_REMAINING = [
  { from: "2023-07-01", value: 745 },
  { from: "2027-01-01", value: 840 },
] as const;

/** Today's date in Slovenia as YYYY-MM-DD. */
function today(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Ljubljana" });
}

/** The minimum remaining amount in force on `date` (YYYY-MM-DD, default today). */
export function minRemainingOn(date: string = today()): number {
  let value: number = MIN_REMAINING[0].value;
  for (const step of MIN_REMAINING) if (date >= step.from) value = step.value;
  return value;
}

/** The next announced change of the minimum remaining amount, if one is still ahead. */
export function minRemainingNext(date: string = today()): { from: string; value: number } | null {
  return MIN_REMAINING.find((step) => step.from > date) ?? null;
}

export const RULES = {
  /** All loan instalments together may take at most this share of net income (DSTI). */
  dstiMax: 0.5,
  /** Amount that must remain each month after all instalments, per borrower, in force today. */
  get minRemaining(): number {
    return minRemainingOn();
  },
  /** Recommended (not binding) share of the property value a bank finances for a primary home. */
  ltvRecommended: 0.8,
  checked: "2026-12-22",
  sourceUrl:
    "https://www.bsi.si/sl/financna-stabilnost/makrobonitetni-instrumenti/makrobonitetne-omejitve-kreditiranja-prebivalstva-veljavno-od-1-julija-2023-dalje",
};
