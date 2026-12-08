// URL slug and Slovenian name forms for the per-bank pages under /stanovanjski-kredit/<slug>.
// `id` matches BankOffer.id in src/data/banks.ts; every bank there needs an entry here.

export interface BankPage {
  id: string;
  slug: string;
  /** Name as people search for it, used in titles and link text. */
  label: string;
  /** "pri <bank>" in the locative, for running text. */
  at: string;
}

export const BANK_PAGES: BankPage[] = [
  { id: "nlb", slug: "nlb", label: "NLB", at: "pri NLB" },
  { id: "otp", slug: "otp-banka", label: "OTP banka", at: "pri OTP banki" },
  { id: "intesa", slug: "intesa-sanpaolo", label: "Intesa Sanpaolo", at: "pri Banki Intesa Sanpaolo" },
  { id: "unicredit", slug: "unicredit", label: "UniCredit", at: "pri UniCredit banki" },
  { id: "gorenjska", slug: "gorenjska-banka", label: "Gorenjska banka", at: "pri Gorenjski banki" },
  { id: "dh", slug: "delavska-hranilnica", label: "Delavska hranilnica", at: "pri Delavski hranilnici" },
  { id: "sparkasse", slug: "sparkasse", label: "Sparkasse", at: "pri banki Sparkasse" },
  { id: "bks", slug: "bks-bank", label: "BKS Bank", at: "pri BKS Bank" },
  { id: "dbs", slug: "dezelna-banka-slovenije", label: "Deželna banka Slovenije", at: "pri Deželni banki Slovenije" },
  { id: "lon", slug: "hranilnica-lon", label: "Hranilnica LON", at: "pri Hranilnici LON" },
  {
    id: "phv",
    slug: "primorska-hranilnica-vipava",
    label: "Primorska hranilnica Vipava",
    at: "pri Primorski hranilnici Vipava",
  },
];

export function bankPath(id: string): string {
  const page = BANK_PAGES.find((b) => b.id === id);
  return page ? `/stanovanjski-kredit/${page.slug}` : "/primerjava-stanovanjskih-kreditov";
}
