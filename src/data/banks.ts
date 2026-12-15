// Housing-loan terms as published by the banks themselves (price lists, rate decisions,
// product pages and online calculators), read on BANKS_CHECKED. Rates are the lowest tier
// each bank publishes for a mortgage-secured loan; `conditions` says what that tier requires.
// Nothing here is estimated: a missing value means the bank does not publish it.

export const BANKS_CHECKED = "2026-12-15";

/** Value that applies to loans of up to `maxYears`. Bands are listed shortest first. */
export interface Band {
  maxYears: number;
  value: number;
}

export interface FeeBand {
  maxYears: number;
  pct: number;
  min?: number;
  max?: number;
}

export interface BankOffer {
  id: string;
  name: string;
  shortName?: string;
  /** Product page. */
  url: string;
  /** Document or page the rates were read from. */
  source: string;
  /** Validity date shown on the source, if any. */
  sourceDate?: string;
  /** Fixed nominal rate, % per year. */
  fixed: Band[];
  /** Reference rate of the variable offer. */
  variableRef: "6M" | "3M";
  /** Margin over the reference rate, percentage points. */
  margin: Band[];
  /** Approval fee for a fixed-rate loan; null when the bank does not publish it. */
  fee: FeeBand[] | null;
  /** Set when a variable-rate loan has a different approval fee. */
  feeVariable?: FeeBand[];
  /** Monthly loan-management fee, EUR. */
  monthlyFee: number | null;
  /** EOM from the bank's own representative example. */
  eom: number | null;
  eomExample?: string;
  maxYears: number;
  conditions: string;
}

const NO_FEE: FeeBand[] = [{ maxYears: 99, pct: 0 }];

export const BANKS: BankOffer[] = [
  {
    id: "nlb",
    name: "NLB",
    url: "https://www.nlb.si/osebno/krediti/stanovanjski-kredit",
    source:
      "https://www.nlb.si/content/dam/nlb/pdf-files/osebne-finance/krediti/obrestne-mere-in-tarifa-za-NLB-kredite-za-fizicne-osebe.pdf",
    sourceDate: "1. 6. 2026",
    fixed: [
      { maxYears: 10, value: 3.5 },
      { maxYears: 20, value: 3.8 },
      { maxYears: 30, value: 4.0 },
    ],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 1.2 },
      { maxYears: 20, value: 1.3 },
      { maxYears: 30, value: 1.5 },
    ],
    fee: NO_FEE,
    monthlyFee: 5,
    eom: 4.12,
    eomExample: "220.000 € na 20 let, fiksna",
    maxYears: 30,
    conditions: "Račun z rednim prilivom in življenjsko zavarovanje, vinkulirano v korist banke.",
  },
  {
    id: "otp",
    name: "OTP banka",
    shortName: "OTP",
    url: "https://www.otpbanka.si/stanovanjski-krediti",
    source: "https://www.otpbanka.si/obrestne-mere-stanovanjski-kredit-redna-ponudba",
    fixed: [
      { maxYears: 10, value: 3.55 },
      { maxYears: 15, value: 3.65 },
      { maxYears: 20, value: 3.7 },
      { maxYears: 25, value: 4.15 },
      { maxYears: 30, value: 4.2 },
    ],
    variableRef: "3M",
    margin: [
      { maxYears: 10, value: 1.25 },
      { maxYears: 15, value: 1.3 },
      { maxYears: 20, value: 1.35 },
      { maxYears: 25, value: 1.5 },
      { maxYears: 30, value: 1.65 },
    ],
    fee: NO_FEE,
    monthlyFee: null,
    eom: 3.85,
    eomExample: "50.000 € na 15 let, fiksna",
    maxYears: 30,
    conditions: "Komitent banke. Brez stroškov odobritve velja kot akcija do preklica.",
  },
  {
    id: "intesa",
    name: "Banka Intesa Sanpaolo",
    shortName: "Intesa",
    url: "https://www.intesasanpaolobank.si/prebivalstvo/krediti-limit-lizing/stanovanjski-kredit.html",
    source:
      "https://www.intesasanpaolobank.si/document/documents/ISPSLOVENIA/dokumenti-splosni/Obrestne-mere_krediti.pdf",
    sourceDate: "1. 12. 2026",
    fixed: [
      { maxYears: 10, value: 3.5 },
      { maxYears: 20, value: 3.65 },
      { maxYears: 25, value: 4.0 },
      { maxYears: 30, value: 4.05 },
    ],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 0.9 },
      { maxYears: 20, value: 1.0 },
      { maxYears: 30, value: 1.2 },
    ],
    fee: NO_FEE,
    monthlyFee: 5.5,
    eom: 4.13,
    eomExample: "50.000 € na 20 let, fiksna",
    maxYears: 30,
    conditions: "Mere »od« za komitente s prejemki pri banki.",
  },
  {
    id: "unicredit",
    name: "UniCredit Banka Slovenija",
    shortName: "UniCredit",
    url: "https://www.unicreditbank.si/si/prebivalstvo/kreditiranje/stanovanjski-kredit.html",
    source: "https://krediti.unicreditbank.si/#/stanovanjski-kredit/izracun",
    sourceDate: "15. 12. 2026",
    fixed: [
      { maxYears: 10, value: 3.25 },
      { maxYears: 20, value: 3.55 },
      { maxYears: 30, value: 3.95 },
    ],
    variableRef: "3M",
    margin: [
      { maxYears: 10, value: 1.0 },
      { maxYears: 20, value: 1.2 },
      { maxYears: 25, value: 1.25 },
      { maxYears: 30, value: 1.4 },
    ],
    fee: NO_FEE,
    monthlyFee: 5,
    eom: 3.99,
    eomExample: "70.000 € na 20 let, fiksna",
    maxYears: 30,
    conditions: "Komitent banke. Mere so prebrane iz spletnega kalkulatorja banke.",
  },
  {
    id: "gorenjska",
    name: "Gorenjska banka",
    shortName: "Gorenjska",
    url: "https://www.gbkr.si/stanovanjski-kredit/",
    source: "https://www.gbkr.si/wp-content/uploads/pdfs/obrestne-mere-za-kredite.pdf",
    sourceDate: "18. 5. 2026",
    fixed: [
      { maxYears: 10, value: 3.3 },
      { maxYears: 20, value: 3.6 },
    ],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 1.5 },
      { maxYears: 20, value: 1.6 },
      { maxYears: 30, value: 1.7 },
    ],
    fee: null,
    monthlyFee: null,
    eom: 3.68,
    eomExample: "90.000 € na 15 let, akcijska fiksna 3,45 %",
    maxYears: 30,
    conditions: "Plača pri banki. Fiksna mera do 20 let, nad 20 let samo spremenljiva.",
  },
  {
    id: "dh",
    name: "Delavska hranilnica",
    shortName: "Delavska hr.",
    url: "https://www.dh.si/krediti/stanovanjski-kredit/",
    source: "https://www.dh.si/doc/tarifa-in-obrestne-mere/sklep-o-obrestnih-merah.pdf",
    sourceDate: "19. 10. 2026",
    fixed: [
      { maxYears: 10, value: 3.1 },
      { maxYears: 20, value: 3.5 },
    ],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 1.0 },
      { maxYears: 20, value: 1.1 },
      { maxYears: 30, value: 1.2 },
    ],
    fee: [
      { maxYears: 10, pct: 1.2, min: 200, max: 480 },
      { maxYears: 20, pct: 1.5, min: 350, max: 500 },
      { maxYears: 30, pct: 1.9, min: 500, max: 700 },
    ],
    monthlyFee: 3.9,
    eom: 3.82,
    eomExample: "100.000 € na 20 let, fiksna",
    maxYears: 30,
    conditions: "Paketni račun s prilivi in zavarovanje. Fiksna mera do 20 let.",
  },
  {
    id: "sparkasse",
    name: "Sparkasse",
    url: "https://www.sparkasse.si/sl/prebivalstvo/krediti/stanovanjski-kredit",
    source: "https://www.sparkasse.si/sl/prebivalstvo/orodja/kalkulatorji/izracun-kredita?creditType=2",
    sourceDate: "15. 12. 2026",
    fixed: [
      { maxYears: 10, value: 3.5 },
      { maxYears: 15, value: 3.8 },
      { maxYears: 20, value: 3.9 },
    ],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 1.1 },
      { maxYears: 15, value: 1.2 },
      { maxYears: 25, value: 1.25 },
      { maxYears: 30, value: 1.4 },
    ],
    fee: null,
    monthlyFee: null,
    eom: 4.12,
    eomExample: "100.000 € na 20 let, fiksna",
    maxYears: 30,
    conditions: "Plača pri banki. Mere so prebrane iz spletnega kalkulatorja banke; fiksna do 20 let.",
  },
  {
    id: "bks",
    name: "BKS Bank",
    shortName: "BKS",
    url: "https://www.bksbank.si/stanovanjski-kredit",
    source: "https://www.bksbank.si/obrestne-mere-krediti-potrosniki",
    sourceDate: "1. 12. 2026",
    fixed: [{ maxYears: 10, value: 3.6 }],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 0.75 },
      { maxYears: 20, value: 0.875 },
      { maxYears: 30, value: 1.0 },
    ],
    fee: [{ maxYears: 99, pct: 1.5, min: 400, max: 2000 }],
    feeVariable: NO_FEE,
    monthlyFee: 0,
    eom: null,
    maxYears: 30,
    conditions: "Komitent banke. Fiksna mera do 10 let; pri spremenljivi ni stroškov odobritve.",
  },
  {
    id: "dbs",
    name: "Deželna banka Slovenije",
    shortName: "DBS",
    url: "https://www.dbs.si/krediti/stanovanjski-kredit",
    source: "https://www.dbs.si/document-download/196-obrestne-mere-fizicne-osebe",
    sourceDate: "1. 12. 2026",
    fixed: [{ maxYears: 10, value: 3.5 }],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 1.35 },
      { maxYears: 20, value: 1.45 },
      { maxYears: 30, value: 1.5 },
    ],
    fee: [{ maxYears: 99, pct: 1.5, min: 30, max: 495 }],
    monthlyFee: null,
    eom: 3.53,
    eomExample: "60.000 € na 10 let, fiksna 3,30 % s popusti",
    maxYears: 30,
    conditions: "Komitent banke. Fiksna mera do 10 let; z dodatnimi produkti do 0,35 odst. točke nižje.",
  },
  {
    id: "lon",
    name: "Hranilnica LON",
    shortName: "LON",
    url: "https://www.lon.si/stanovanjski-kredit",
    source: "https://www.lon.si/sites/default/files/2026-11/Sklep-o-obrestnih-merah_6-2026_objava_0.pdf",
    sourceDate: "18. 11. 2026",
    fixed: [
      { maxYears: 10, value: 3.8 },
      { maxYears: 20, value: 4.1 },
    ],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 1.0 },
      { maxYears: 20, value: 1.1 },
      { maxYears: 30, value: 1.3 },
    ],
    fee: [{ maxYears: 99, pct: 1.2, min: 300, max: 800 }],
    monthlyFee: 3.9,
    eom: 4.51,
    eomExample: "100.000 € na 20 let, fiksna",
    maxYears: 30,
    conditions: "Mere »od« za stranke z računom in prilivi pri hranilnici. Fiksna do 20 let.",
  },
  {
    id: "phv",
    name: "Primorska hranilnica Vipava",
    shortName: "PHV",
    url: "https://www.phv.si/stanovanjski-kredit",
    source: "https://phv.si/wp-content/uploads/2026/11/Sklep-o-obrestnih-merah-16.11.26-1.pdf",
    sourceDate: "16. 11. 2026",
    fixed: [
      { maxYears: 10, value: 3.1 },
      { maxYears: 15, value: 3.45 },
      { maxYears: 20, value: 3.8 },
    ],
    variableRef: "6M",
    margin: [
      { maxYears: 10, value: 1.3 },
      { maxYears: 15, value: 1.4 },
      { maxYears: 20, value: 1.45 },
      { maxYears: 25, value: 1.75 },
    ],
    fee: NO_FEE,
    monthlyFee: 3.5,
    eom: null,
    maxYears: 25,
    conditions: "Komitent hranilnice. Fiksna mera je akcijska ponudba z omejeno kvoto, do 20 let.",
  },
];

export function band(bands: Band[], years: number): number | null {
  return bands.find((b) => years <= b.maxYears)?.value ?? null;
}

export function approvalFee(bank: BankOffer, amount: number, years: number, variable: boolean): number | null {
  const bands = variable && bank.feeVariable ? bank.feeVariable : bank.fee;
  if (!bands) return null;
  const b = bands.find((f) => years <= f.maxYears);
  if (!b) return null;
  let fee = (amount * b.pct) / 100;
  if (b.min != null) fee = Math.max(fee, b.min);
  if (b.max != null) fee = Math.min(fee, b.max);
  return fee;
}
