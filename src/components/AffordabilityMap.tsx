"use client";

import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoneyField, NumberField, ResultRow } from "@/components/field";
import { Stat } from "@/components/page-shell";
import data from "@/data/municipalities.json";
import { budget } from "@/lib/affordability";
import { eur } from "@/lib/format";

interface Municipality {
  id: number;
  name: string;
  /** Median sale price of an apartment, EUR per m²; null when there were too few sales. */
  price: number | null;
  sales: number;
  cx: number;
  cy: number;
  d: string;
}

const ITEMS = data.items as Municipality[];
const NO_DATA = "#e7ecec";

/** Share of the wanted apartment the budget covers → colour. Warm = out of reach, teal = within reach. */
const SCALE = [
  { min: 2.5, color: "#0b4a44", label: "Nad 250 % želene velikosti" },
  { min: 1.75, color: "#127268", label: "175–250 %" },
  { min: 1.25, color: "#4fa89b", label: "125–175 %" },
  { min: 1, color: "#a5d8cf", label: "100–125 %: ravno dovolj" },
  { min: 0.75, color: "#fbd38d", label: "75–100 %: malo premalo" },
  { min: 0.5, color: "#f59e0b", label: "50–75 %" },
  { min: 0, color: "#c2410c", label: "Pod 50 % želene velikosti" },
];

function colorFor(ratio: number | null) {
  if (ratio === null) return NO_DATA;
  return (SCALE.find((s) => ratio >= s.min) ?? SCALE[SCALE.length - 1]).color;
}

const m2 = (v: number) => `${v.toLocaleString("sl-SI", { maximumFractionDigits: 0 })} m²`;

export default function AffordabilityMap({ defaultRate = 3.2 }: { defaultRate?: number }) {
  const [income, setIncome] = useState(2400);
  const [borrowers, setBorrowers] = useState(1);
  const [debts, setDebts] = useState(0);
  const [savings, setSavings] = useState(40000);
  const [rate, setRate] = useState(defaultRate);
  const [years, setYears] = useState(25);
  const [size, setSize] = useState(55);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [hoverId, setHoverId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);

  const b = useMemo(
    () => budget({ income, borrowers, debts, savings, ratePct: rate, years }),
    [income, borrowers, debts, savings, rate, years]
  );
  const wanted = isFinite(size) && size > 0 ? size : 1;

  const rows = useMemo(
    () =>
      ITEMS.map((m) => {
        const area = m.price ? b.price / m.price : null;
        return { ...m, area, ratio: area === null ? null : area / wanted };
      }),
    [b.price, wanted]
  );
  const priced = useMemo(
    () => rows.filter((r) => r.area !== null).sort((x, y) => y.area! - x.area!),
    [rows]
  );
  const affordable = priced.filter((r) => r.ratio! >= 1);
  const activeId = hoverId ?? selectedId;
  const active = rows.find((r) => r.id === activeId) ?? null;
  const listed = showAll ? priced : priced.slice(0, 12);

  return (
    <div className="space-y-5 lg:space-y-6">
      <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Vaši podatki</CardTitle>
            <CardDescription>Zemljevid se obarva sproti. Podatkov ne shranjujemo.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <MoneyField id="m-income" label="Neto mesečni prihodek" value={income} onChange={setIncome} hint="Skupaj za vse kreditojemalce." />
            <div className="grid grid-cols-2 gap-3">
              <NumberField id="m-borrowers" label="Kreditojemalcev" step={1} min={1} max={4} value={borrowers} onChange={setBorrowers} />
              <NumberField id="m-size" label="Želena velikost" suffix="m²" step={5} min={15} max={200} value={size} onChange={setSize} />
            </div>
            <MoneyField id="m-debts" label="Obstoječi mesečni obroki" value={debts} onChange={setDebts} />
            <MoneyField id="m-savings" label="Prihranki za polog" value={savings} onChange={setSavings} />
            <div className="grid grid-cols-2 gap-3">
              <NumberField id="m-rate" label="Obrestna mera" suffix="%" step={0.05} min={0} max={20} value={rate} onChange={setRate} />
              <NumberField id="m-years" label="Doba" suffix="let" step={1} min={1} max={30} value={years} onChange={setYears} />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5 lg:col-span-3 lg:space-y-6">
          <Card className="border-transparent bg-secondary">
            <CardHeader>
              <CardDescription>Vaš proračun za nakup</CardDescription>
              <CardTitle className="text-5xl font-semibold tracking-tight tabular-nums md:text-6xl">{eur(b.price)}</CardTitle>
            </CardHeader>
            <CardContent className="divide-y divide-foreground/10 text-[15px]">
              <ResultRow label="Najvišji kredit" value={eur(b.loan)} />
              <ResultRow label="Najvišji mesečni obrok" value={eur(b.payment)} />
              <ResultRow
                label={`Občine, kjer to zadošča za ${m2(wanted)}`}
                value={`${affordable.length} od ${priced.length}`}
                strong
              />
            </CardContent>
          </Card>
          <div className="grid gap-4 sm:grid-cols-2">
            <Stat
              label="Največ kvadratnih metrov"
              value={priced[0] ? m2(priced[0].area!) : "–"}
              hint={priced[0] ? `${priced[0].name}, ${eur(priced[0].price)} / m²` : undefined}
            />
            <Stat
              label="Najmanj kvadratnih metrov"
              value={priced.length ? m2(priced[priced.length - 1].area!) : "–"}
              hint={
                priced.length
                  ? `${priced[priced.length - 1].name}, ${eur(priced[priced.length - 1].price)} / m²`
                  : undefined
              }
            />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Kje vaš proračun zadošča za {m2(wanted)}</CardTitle>
          <CardDescription>
            Barva pove, kolikšen del želenega stanovanja lahko kupite po mediani cen v občini. Tapnite občino
            za podrobnosti.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 lg:grid-cols-[1fr_260px] lg:gap-8">
            <svg
              viewBox={`0 0 ${data.width} ${data.height}`}
              role="img"
              aria-label="Zemljevid Slovenije po občinah, obarvan glede na to, koliko stanovanja si lahko privoščite"
              className="h-auto w-full touch-manipulation select-none"
              onMouseLeave={() => setHoverId(null)}
            >
              {rows.map((m) => (
                <path
                  key={m.id}
                  d={m.d}
                  fill={colorFor(m.ratio)}
                  stroke="#fff"
                  strokeWidth={0.8}
                  strokeLinejoin="round"
                  className="cursor-pointer outline-none"
                  onMouseEnter={() => setHoverId(m.id)}
                  onClick={() => setSelectedId(m.id)}
                >
                  <title>{m.name}</title>
                </path>
              ))}
              {active && (
                <path d={active.d} fill="none" stroke="hsl(var(--foreground))" strokeWidth={2.4} strokeLinejoin="round" pointerEvents="none" />
              )}
            </svg>

            <div className="space-y-5">
              <div className="min-h-[9.5rem] rounded-2xl bg-secondary p-4">
                {active ? (
                  <>
                    <div className="text-lg font-semibold">{active.name}</div>
                    {active.price ? (
                      <dl className="mt-2 space-y-1.5 text-sm">
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">Mediana cene</dt>
                          <dd className="tabular-nums">{eur(active.price)} / m²</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">Privoščite si</dt>
                          <dd className="font-semibold tabular-nums">{m2(active.area!)}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">{m2(wanted)} stane</dt>
                          <dd className="tabular-nums">{eur(active.price * wanted)}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted-foreground">Prodaj v vzorcu</dt>
                          <dd className="tabular-nums">{active.sales}</dd>
                        </div>
                      </dl>
                    ) : (
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        Premalo prodaj stanovanj za zanesljivo ceno ({active.sales} v obdobju).
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Izberite občino na zemljevidu ali v seznamu spodaj.
                  </p>
                )}
              </div>
              <ul className="space-y-2 text-sm">
                {SCALE.map((s) => (
                  <li key={s.label} className="flex items-center gap-2.5">
                    <span className="h-3.5 w-3.5 shrink-0 rounded-[4px]" style={{ background: s.color }} />
                    {s.label}
                  </li>
                ))}
                <li className="flex items-center gap-2.5 text-muted-foreground">
                  <span className="h-3.5 w-3.5 shrink-0 rounded-[4px]" style={{ background: NO_DATA }} />
                  Premalo prodaj za oceno
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Občine po tem, koliko stanovanja dobite</CardTitle>
          <CardDescription>Razvrščeno od največ kvadratnih metrov za vaš proračun navzdol.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Občina</TableHead>
                <TableHead className="text-right">Cena / m²</TableHead>
                <TableHead className="text-right">Privoščite si</TableHead>
                <TableHead className="hidden text-right sm:table-cell">{m2(wanted)} stane</TableHead>
                <TableHead className="hidden text-right md:table-cell">Prodaj</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {listed.map((r) => (
                <TableRow key={r.id} className="cursor-pointer" onClick={() => setSelectedId(r.id)}>
                  <TableCell className="font-medium">
                    <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: colorFor(r.ratio) }} />
                    {r.name}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{eur(r.price)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{m2(r.area!)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">{eur(r.price! * wanted)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">{r.sales}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="px-6 pt-4 sm:px-0">
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              aria-expanded={showAll}
              className="inline-flex h-10 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              {showAll ? "Pokaži manj" : `Pokaži vseh ${priced.length} občin`}
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
