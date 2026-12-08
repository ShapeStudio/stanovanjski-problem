export function eur(value: number | null | undefined, decimals = 0): string {
  if (value === null || value === undefined || !isFinite(value)) return "–";
  return value.toLocaleString("sl-SI", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function pct(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || !isFinite(value)) return "–";
  return (
    value.toLocaleString("sl-SI", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) + " %"
  );
}

const MONTHS = ["jan.", "feb.", "mar.", "apr.", "maj", "jun.", "jul.", "avg.", "sep.", "okt.", "nov.", "dec."];
const MONTHS_LONG = [
  "januar", "februar", "marec", "april", "maj", "junij",
  "julij", "avgust", "september", "oktober", "november", "december",
];

/** "2026-09" → "sep. 2026" (or "september 2026" when long). */
export function period(p: string, long = false): string {
  const [y, m] = p.split("-");
  const i = parseInt(m, 10) - 1;
  return `${(long ? MONTHS_LONG : MONTHS)[i] ?? m} ${y}`;
}

/** "2026-12-08" → "8. 12. 2026". */
export function slDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}. ${m}. ${y}`;
}
