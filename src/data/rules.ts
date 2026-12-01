// Banka Slovenije macroprudential limits on household lending, in force since 1 July 2023.
// Source: https://www.bsi.si/sl/financna-stabilnost/makrobonitetni-instrumenti/makrobonitetne-omejitve-kreditiranja-prebivalstva-veljavno-od-1-julija-2023-dalje
export const RULES = {
  /** All loan instalments together may take at most this share of net income (DSTI). */
  dstiMax: 0.5,
  /** Amount that must remain each month after all instalments, per borrower, 2026. */
  minRemaining: 745,
  /** Recommended (not binding) share of the property value a bank finances for a primary home. */
  ltvRecommended: 0.8,
  checked: "2026-12-01",
  sourceUrl:
    "https://www.bsi.si/sl/financna-stabilnost/makrobonitetni-instrumenti/makrobonitetne-omejitve-kreditiranja-prebivalstva-veljavno-od-1-julija-2023-dalje",
} as const;
