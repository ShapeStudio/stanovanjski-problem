import { RULES } from "@/data/rules";
import { principalFromPayment } from "@/lib/loan";

export interface Household {
  /** Net monthly income of all borrowers together. */
  income: number;
  borrowers: number;
  /** Existing monthly instalments. */
  debts: number;
  savings: number;
  ratePct: number;
  years: number;
}

export interface Budget {
  payment: number;
  loan: number;
  /** Loan plus savings. */
  price: number;
  limitedBy: "none" | "dsti" | "remaining";
}

/** Highest instalment, loan and purchase price under the Banka Slovenije limits. */
export function budget(h: Household): Budget {
  const income = h.income || 0;
  const debts = h.debts || 0;
  const n = isFinite(h.borrowers) && h.borrowers >= 1 ? Math.round(h.borrowers) : 1;
  const rate = isFinite(h.ratePct) ? h.ratePct : 0;
  const years = isFinite(h.years) && h.years > 0 ? h.years : 1;
  const byDsti = income * RULES.dstiMax - debts;
  const byRemaining = income - debts - RULES.minRemaining * n;
  const payment = Math.max(0, Math.min(byDsti, byRemaining));
  const loan = principalFromPayment(payment, rate, years);
  return {
    payment,
    loan,
    price: loan + (h.savings || 0),
    limitedBy: payment <= 0 ? "none" : byDsti <= byRemaining ? "dsti" : "remaining",
  };
}
