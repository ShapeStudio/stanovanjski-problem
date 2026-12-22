import snapshot from "@/data/ecb-snapshot.json";

// Public statistics from the ECB Data Portal (https://data.ecb.europa.eu).
// Pages refetch once a day; if the API is unreachable or slow the committed snapshot is used.

export interface Observation {
  period: string; // YYYY-MM
  value: number;
}

export const SERIES = {
  /** New housing loans to households, Slovenia, agreed annual rate. */
  siHousing: "MIR/M.SI.B.A2C.A.R.A.2250.EUR.N",
  /** Same, euro area. */
  eaHousing: "MIR/M.U2.B.A2C.A.R.A.2250.EUR.N",
  /** Slovenia, annual percentage rate of charge (EOM). */
  siHousingAprc: "MIR/M.SI.B.A2C.A.C.A.2250.EUR.N",
  /** Slovenia, variable rate or fixed for up to 1 year. */
  siVariable: "MIR/M.SI.B.A2C.F.R.A.2250.EUR.N",
  /** Slovenia, rate fixed for more than 10 years. */
  siFixedLong: "MIR/M.SI.B.A2C.P.R.A.2250.EUR.N",
  euribor3m: "FM/M.U2.EUR.RT.MM.EURIBOR3MD_.HSTA",
  euribor6m: "FM/M.U2.EUR.RT.MM.EURIBOR6MD_.HSTA",
  euribor12m: "FM/M.U2.EUR.RT.MM.EURIBOR1YD_.HSTA",
} as const;

export type SeriesName = keyof typeof SERIES;

const fallback = snapshot as Record<string, Observation[]>;

export async function getSeries(name: SeriesName, months = 60): Promise<Observation[]> {
  const url = `https://data-api.ecb.europa.eu/service/data/${SERIES[name]}?format=csvdata&lastNObservations=${months}`;
  try {
    // Without a limit a slow answer from the ECB stalls the whole page build.
    const res = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`ECB ${res.status}`);
    const rows = parseCsv(await res.text());
    if (rows.length === 0) throw new Error("ECB empty");
    return rows;
  } catch {
    return (fallback[name] ?? []).slice(-months);
  }
}

function parseCsv(csv: string): Observation[] {
  const lines = csv.trim().split(/\r?\n/);
  const header = lines[0].split(",");
  const iPeriod = header.indexOf("TIME_PERIOD");
  const iValue = header.indexOf("OBS_VALUE");
  if (iPeriod < 0 || iValue < 0) return [];
  const out: Observation[] = [];
  for (const line of lines.slice(1)) {
    // The first columns (keys, period, value) never contain quoted commas.
    const cols = line.split(",");
    const value = parseFloat(cols[iValue]);
    if (cols[iPeriod] && isFinite(value)) out.push({ period: cols[iPeriod], value });
  }
  return out;
}

export function latest(series: Observation[]): Observation | null {
  return series.length ? series[series.length - 1] : null;
}

/** Join several series on period for charting. */
export function joinSeries(named: Record<string, Observation[]>): Array<Record<string, number | string>> {
  const periods = new Set<string>();
  Object.values(named).forEach((s) => s.forEach((o) => periods.add(o.period)));
  return [...periods].sort().map((p) => {
    const row: Record<string, number | string> = { period: p };
    for (const [key, s] of Object.entries(named)) {
      const hit = s.find((o) => o.period === p);
      if (hit) row[key] = hit.value;
    }
    return row;
  });
}
