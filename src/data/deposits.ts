// Fixed-term deposit rates in EUR for private individuals, as published by the banks themselves
// (rate decisions and price-list pages), read on DEPOSITS_CHECKED. These are the regular rates;
// promotional rates tied to new customers, salary transfer or an investment product are left
// out. Where a bank publishes a separate rate for deposits opened in its online or mobile bank,
// that rate is used and `note` says so. Where the rate depends on the amount, the lowest amount
// tier is used. Nothing here is estimated: a bank without a published rate for a term has no
// band covering it.

export const DEPOSITS_CHECKED = "2026-12-22";

/** Annual nominal rate for deposits of `from` to `to` days (both inclusive; `to` null = no upper limit). */
export interface DepositBand {
  from: number;
  to: number | null;
  rate: number;
}

export interface DepositOffer {
  /** Matches BankOffer.id in banks.ts. */
  id: string;
  name: string;
  /** Product or price-list page. */
  url: string;
  /** Document or page the rates were read from. */
  source: string;
  /** Validity date shown on the source, if any. */
  sourceDate?: string;
  /** Lowest amount the bank accepts, EUR; null when not published. */
  minAmount: number | null;
  bands: DepositBand[];
  note?: string;
}

const Y = 365;

export const DEPOSITS: DepositOffer[] = [
  {
    id: "bks",
    name: "BKS Bank",
    url: "https://www.bksbank.si/obrestne-mere-vloge-potrosniki",
    source: "https://www.bksbank.si/obrestne-mere-vloge-potrosniki",
    sourceDate: "1. 10. 2026",
    minAmount: 1000,
    // The bank publishes rates for exactly 3, 6, 12, 24 and 36 months.
    bands: [
      { from: 89, to: 92, rate: 2.0 },
      { from: 181, to: 184, rate: 2.3 },
      { from: Y, to: Y + 1, rate: 2.5 },
      { from: 2 * Y, to: 2 * Y + 1, rate: 2.6 },
      { from: 3 * Y, to: 3 * Y + 1, rate: 1.75 },
    ],
    note: "Banka objavlja mere samo za vezavo 3, 6, 12, 24 in 36 mesecev.",
  },
  {
    id: "sparkasse",
    name: "Sparkasse",
    url: "https://www.sparkasse.si/sl/prebivalstvo/varcevanje/depozit",
    source: "https://www.sparkasse.si/sl/prebivalstvo/ceniki-in-obrestne-mere/varcevanja",
    sourceDate: "1. 12. 2026",
    minAmount: 500,
    // Column "Online sklenjeni depoziti"; in a branch: 0.90 / 1.00 / 1.30 / 1.50 / 2.00.
    bands: [
      { from: 31, to: 60, rate: 1.2 },
      { from: 61, to: 90, rate: 1.3 },
      { from: 91, to: 180, rate: 1.6 },
      { from: 181, to: Y, rate: 1.8 },
      { from: Y + 1, to: null, rate: 2.3 },
    ],
    note: "Mera za depozit, sklenjen v spletni ali mobilni banki. V poslovalnici je po ceniku 0,30 odst. točke nižja.",
  },
  {
    id: "unicredit",
    name: "UniCredit Banka Slovenija",
    url: "https://www.unicreditbank.si/si/prebivalstvo/nalozbe/klasicni-depozit.html",
    source: "https://www.unicreditbank.si/si/prebivalstvo/pripomocki/obrestne-mere.html",
    sourceDate: "15. 12. 2026",
    minAmount: 500,
    // Online column of "A.3.2. Klasični depoziti"; in a branch: 0.60 / 1.10 / 1.50 / 1.70 / 1.90.
    bands: [
      { from: 31, to: 90, rate: 1.0 },
      { from: 91, to: Y, rate: 1.5 },
      { from: Y + 1, to: 2 * Y, rate: 1.9 },
      { from: 2 * Y + 1, to: 3 * Y, rate: 2.1 },
      { from: 3 * Y + 1, to: 5 * Y, rate: 2.3 },
    ],
    note: "Mera za depozit do 100.000 EUR, sklenjen v spletni ali mobilni banki. V poslovalnici je po sklepu 0,40 odst. točke nižja.",
  },
  {
    id: "nlb",
    name: "NLB",
    url: "https://www.nlb.si/osebno/varcevanja-in-nalozbe/depozit",
    source:
      "https://www.nlb.si/content/dam/nlb/pdf-files/osebne-finance/varcevanja-in-nalozbe/NLB-Depoziti-in-varcevanja-obrestne-mere-in-tarifa-za-prebivalstvo.pdf",
    sourceDate: "1. 10. 2026",
    minAmount: 1500,
    // Column "prek spletne in mobilne banke NLB Klik"; in a branch: 0.55 / 0.70 / 1.50 / 1.40.
    // "od 13 do vključno 24 mesecev", "od 25 do vključno 60 mesecev".
    bands: [
      { from: 31, to: 180, rate: 0.65 },
      { from: 181, to: Y, rate: 0.9 },
      { from: 395, to: 2 * Y, rate: 1.7 },
      { from: 2 * Y + 1, to: 5 * Y, rate: 1.6 },
    ],
    note: "Mera za depozit, sklenjen v spletni ali mobilni banki. V poslovalnici je po izvlečku 0,10 do 0,20 odst. točke nižja.",
  },
  {
    id: "intesa",
    name: "Banka Intesa Sanpaolo",
    url: "https://www.intesasanpaolobank.si/prebivalstvo/varcevanja-in-depozit/depozit.html",
    source:
      "https://www.intesasanpaolobank.si/document/documents/ISPSLOVENIA/dokumenti-splosni/Obrestne-mere_varcevanja-in-depoziti.pdf",
    sourceDate: "8. 10. 2026",
    minAmount: 300,
    // Published by months: 1, 2, 3–5, 6–8, 9–11, 12–23, 24–36; amounts up to 50,000 EUR.
    bands: [
      { from: 28, to: 88, rate: 0.01 },
      { from: 89, to: 180, rate: 0.5 },
      { from: 181, to: Y - 1, rate: 0.7 },
      { from: Y, to: 2 * Y - 1, rate: 1.5 },
      { from: 2 * Y, to: 3 * Y + 1, rate: 1.9 },
    ],
    note: "Mera za zneske do 50.000 EUR; za višje zneske je po objavi banke 0,20 odst. točke višja.",
  },
  {
    id: "otp",
    name: "OTP banka",
    url: "https://www.otpbanka.si/depozit",
    source: "https://www.otpbanka.si/obrestne-mere-kratkorocni-depozit",
    minAmount: 500,
    bands: [
      { from: 8, to: 90, rate: 0.01 },
      { from: 91, to: 180, rate: 0.5 },
      { from: 181, to: Y, rate: 0.75 },
    ],
    note: "Redna ponudba do 12 mesecev. Za daljše vezave v evrih banka redne mere ne objavlja.",
  },
  {
    id: "dh",
    name: "Delavska hranilnica",
    url: "https://www.dh.si/doc/tarifa-in-obrestne-mere/sklep-o-obrestnih-merah.pdf",
    source: "https://www.dh.si/doc/tarifa-in-obrestne-mere/sklep-o-obrestnih-merah.pdf",
    sourceDate: "21. 12. 2026",
    minAmount: 100,
    bands: [
      { from: 31, to: 90, rate: 0.8 },
      { from: 91, to: 180, rate: 1.2 },
      { from: 181, to: 270, rate: 1.4 },
      { from: 271, to: Y, rate: 1.5 },
      { from: Y + 1, to: 2 * Y, rate: 1.9 },
      { from: 2 * Y + 1, to: 3 * Y, rate: 2.0 },
      { from: 3 * Y + 1, to: 4 * Y, rate: 2.0 },
      { from: 4 * Y + 1, to: 5 * Y, rate: 2.1 },
      { from: 5 * Y + 1, to: null, rate: 2.3 },
    ],
    note: "Mere za imetnike osebnega računa pri hranilnici.",
  },
  {
    id: "gorenjska",
    name: "Gorenjska banka",
    url: "https://www.gbkr.si/klasicni-depozit/",
    source: "https://www.gbkr.si/wp-content/uploads/pdfs/obrestne-mere-za-depozite-za-prebivalstvo.pdf",
    sourceDate: "16. 11. 2026",
    minAmount: 250,
    bands: [
      { from: 31, to: 60, rate: 0.3 },
      { from: 61, to: 90, rate: 0.4 },
      { from: 91, to: 180, rate: 0.7 },
      { from: 181, to: 270, rate: 1.0 },
      { from: 271, to: Y, rate: 0.95 },
      // "Od vključno 13 do 23 mesecev", "od vključno 24 do 35 mesecev".
      { from: 395, to: 2 * Y - 1, rate: 1.7 },
      { from: 2 * Y, to: 3 * Y - 1, rate: 1.9 },
    ],
    note: "Vezava od 13 do 35 mesecev; daljše dobe banka ne objavlja.",
  },
  {
    id: "dbs",
    name: "Deželna banka Slovenije",
    url: "https://www.dbs.si/document-download/196-obrestne-mere-fizicne-osebe",
    source: "https://www.dbs.si/document-download/196-obrestne-mere-fizicne-osebe",
    sourceDate: "1. 12. 2026",
    minAmount: null,
    bands: [
      { from: 31, to: 60, rate: 0.7 },
      { from: 61, to: 90, rate: 0.9 },
      { from: 91, to: 180, rate: 1.0 },
      { from: 181, to: 270, rate: 1.1 },
      { from: 271, to: Y, rate: 1.2 },
      { from: Y + 1, to: 2 * Y, rate: 1.7 },
      { from: 2 * Y + 1, to: 3 * Y, rate: 1.8 },
      { from: 3 * Y + 1, to: 5 * Y, rate: 2.0 },
      { from: 5 * Y + 1, to: null, rate: 2.2 },
    ],
  },
  {
    id: "lon",
    name: "Hranilnica LON",
    url: "https://www.lon.si/obrestne-mere-tarifa",
    source: "https://www.lon.si/sites/default/files/2026-11/Sklep-o-obrestnih-merah_6-2026_objava_0.pdf",
    sourceDate: "18. 11. 2026",
    minAmount: 200,
    bands: [
      { from: 31, to: 90, rate: 0.6 },
      { from: 91, to: 180, rate: 0.8 },
      { from: 181, to: Y, rate: 1.45 },
      { from: Y + 1, to: 2 * Y, rate: 1.65 },
      { from: 2 * Y + 1, to: 3 * Y, rate: 1.75 },
      { from: 3 * Y + 1, to: null, rate: 1.85 },
    ],
    note: "Redna depozitna ponudba za komitente hranilnice.",
  },
  {
    id: "phv",
    name: "Primorska hranilnica Vipava",
    url: "https://phv.si/obrestne-mere/",
    source: "https://phv.si/wp-content/uploads/2026/11/Sklep-o-obrestnih-merah-16.11.26-1.pdf",
    sourceDate: "16. 11. 2026",
    minAmount: 500,
    bands: [
      { from: 15, to: 30, rate: 0.005 },
      { from: 31, to: 60, rate: 0.3 },
      { from: 61, to: 90, rate: 0.5 },
      { from: 91, to: Y, rate: 0.5 },
      { from: Y + 1, to: 2 * Y, rate: 1.7 },
      { from: 2 * Y + 1, to: 3 * Y, rate: 1.1 },
    ],
    note: "Vezava do 36 mesecev.",
  },
];

/** Terms offered in the comparison, as a number of days that falls inside the banks' published bands. */
export const DEPOSIT_TERMS = [
  { days: 91, months: 3, label: "3 mesece", short: "3 mes." },
  { days: 183, months: 6, label: "6 mesecev", short: "6 mes." },
  { days: Y, months: 12, label: "12 mesecev", short: "12 mes." },
  { days: 396, months: 13, label: "13 mesecev", short: "13 mes." },
  { days: 2 * Y, months: 24, label: "24 mesecev", short: "24 mes." },
  { days: 3 * Y, months: 36, label: "36 mesecev", short: "36 mes." },
] as const;

export function depositRate(offer: DepositOffer, days: number): number | null {
  return offer.bands.find((b) => days >= b.from && (b.to === null || days <= b.to))?.rate ?? null;
}

/** Simple (linear) interest for the whole term, before tax. */
export function depositInterest(amount: number, ratePct: number, days: number): number {
  return (amount * ratePct * days) / (100 * Y);
}
