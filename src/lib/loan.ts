// Loan maths shared by every calculator on the site.

/** Monthly annuity payment for a loan. */
export function annuity(principal: number, annualRatePct: number, years: number): number {
  const n = Math.round(years * 12);
  if (principal <= 0 || n <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return principal / n;
  return (principal * r) / (1 - Math.pow(1 + r, -n));
}

/** Largest loan a given monthly payment can service. */
export function principalFromPayment(payment: number, annualRatePct: number, years: number): number {
  const n = Math.round(years * 12);
  if (payment <= 0 || n <= 0) return 0;
  const r = annualRatePct / 100 / 12;
  if (r === 0) return payment * n;
  return (payment * (1 - Math.pow(1 + r, -n))) / r;
}

export interface YearRow {
  year: number;
  interest: number;
  principal: number;
  balance: number;
}

/** Amortisation schedule aggregated per year. */
export function yearlySchedule(principal: number, annualRatePct: number, years: number): YearRow[] {
  const n = Math.round(years * 12);
  const r = annualRatePct / 100 / 12;
  const payment = annuity(principal, annualRatePct, years);
  const rows: YearRow[] = [];
  let balance = principal;
  let interestYear = 0;
  let principalYear = 0;
  for (let m = 1; m <= n; m++) {
    const interest = balance * r;
    const paid = Math.min(balance, payment - interest);
    balance -= paid;
    interestYear += interest;
    principalYear += paid;
    if (m % 12 === 0 || m === n) {
      rows.push({
        year: Math.ceil(m / 12),
        interest: interestYear,
        principal: principalYear,
        balance: Math.max(0, balance),
      });
      interestYear = 0;
      principalYear = 0;
    }
  }
  return rows;
}

/**
 * Effective annual rate (EOM) of a loan with an upfront fee and a fixed monthly cost.
 * Solves for the monthly rate at which the payments discount back to the money
 * actually received, then annualises it.
 */
export function effectiveRate(
  principal: number,
  annualRatePct: number,
  years: number,
  upfrontFee = 0,
  monthlyCost = 0
): number {
  const n = Math.round(years * 12);
  const received = principal - upfrontFee;
  const outflow = annuity(principal, annualRatePct, years) + monthlyCost;
  if (received <= 0 || n <= 0 || outflow <= 0) return 0;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const pv = mid === 0 ? outflow * n : (outflow * (1 - Math.pow(1 + mid, -n))) / mid;
    if (pv > received) lo = mid;
    else hi = mid;
  }
  return (Math.pow(1 + (lo + hi) / 2, 12) - 1) * 100;
}
