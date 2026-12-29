// Helpers for the price pages under /cene-stanovanj, built on src/data/municipalities.json
// (GURS transaction register, see scripts/README.md). Nothing here is estimated: a municipality
// without enough sales has no median and gets no page.

import data from "@/data/municipalities.json";

export interface Municipality {
  id: number;
  name: string;
  slug: string;
  /** Median price of sold apartments, EUR per m². */
  price: number;
  sales: number;
  cx: number;
  cy: number;
  /** 1 = most expensive among municipalities with a median. */
  rank: number;
}

const TRANSLIT: Record<string, string> = { č: "c", š: "s", ž: "z", ć: "c", đ: "d" };

export function municipalitySlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[čšžćđ]/g, (c) => TRANSLIT[c])
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const YEARS: string[] = data.years;
export const MIN_SALES: number = data.minSales;
export const MUNICIPALITY_COUNT: number = data.items.length;
export const TOTAL_SALES: number = data.items.reduce((sum, i) => sum + i.sales, 0);

/** Municipalities with a median, most expensive first. */
export const PRICED: Municipality[] = data.items
  .filter((i): i is typeof i & { price: number } => i.price !== null)
  .sort((a, b) => b.price - a.price || a.name.localeCompare(b.name, "sl"))
  .map((i, index) => ({
    id: i.id,
    name: i.name,
    slug: municipalitySlug(i.name),
    price: i.price,
    sales: i.sales,
    cx: i.cx,
    cy: i.cy,
    rank: index + 1,
  }));

export function findMunicipality(slug: string): Municipality | undefined {
  return PRICED.find((m) => m.slug === slug);
}

/** The closest municipalities with a median, by distance between map centroids. */
export function nearest(m: Municipality, count: number): Municipality[] {
  return PRICED.filter((o) => o.id !== m.id)
    .map((o) => ({ o, d: Math.hypot(o.cx - m.cx, o.cy - m.cy) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, count)
    .map((x) => x.o);
}

/** "2025 in 2026". */
export function yearsLabel(): string {
  return YEARS.join(" in ");
}
