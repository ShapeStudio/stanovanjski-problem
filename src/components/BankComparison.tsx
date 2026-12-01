"use client";

import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { MoneyField, NumberField } from "@/components/field";
import { Stat } from "@/components/page-shell";
import { approvalFee, band, type BankOffer } from "@/data/banks";
import { CHART, axisTick, tooltipStyle } from "@/lib/chart";
import { annuity } from "@/lib/loan";
import { eur, pct } from "@/lib/format";

type Mode = "fixed" | "variable";

interface Props {
  banks: BankOffer[];
  /** Latest Euribor (monthly averages), used for variable-rate offers. */
  euribor: Record<"6M" | "3M", number>;
  /** Market average rate on new housing loans in Slovenia (ECB). */
  marketAverage: number | null;
}

interface Row {
  bank: BankOffer;
  rate: number | null;
  payment: number | null;
  total: number | null;
  fee: number | null;
}

function rateFor(bank: BankOffer, mode: Mode, years: number, euribor: Record<"6M" | "3M", number>): number | null {
  if (mode === "variable") {
    const margin = band(bank.margin, years);
    return margin == null ? null : Math.max(0, euribor[bank.variableRef]) + margin;
  }
  return band(bank.fixed, years);
}

export default function BankComparison({ banks, euribor, marketAverage }: Props) {
  const [amount, setAmount] = useState(150000);
  const [years, setYears] = useState(20);
  const [mode, setMode] = useState<Mode>("fixed");

  const { rows, missing, stats } = useMemo(() => {
    const a = amount || 0;
    const y = isFinite(years) && years > 0 ? years : 1;
    const all: Row[] = banks.map((bank) => {
      const rate = rateFor(bank, mode, y, euribor);
      const payment = rate == null ? null : annuity(a, rate, y);
      return {
        bank,
        rate,
        payment,
        total: payment == null ? null : payment * y * 12,
        fee: approvalFee(bank, a, y, mode === "variable"),
      };
    });
    const withRate = all.filter((r) => r.rate != null).sort((x, z) => x.rate! - z.rate!);
    const rates = withRate.map((r) => r.rate!);
    const mid = Math.floor(rates.length / 2);
    const median = rates.length ? (rates.length % 2 ? rates[mid] : (rates[mid - 1] + rates[mid]) / 2) : null;
    const first = withRate[0];
    const last = withRate[withRate.length - 1];
    return {
      rows: withRate,
      missing: all.filter((r) => r.rate == null),
      stats: {
        lowest: first ?? null,
        median,
        spreadMonthly: first && last ? last.payment! - first.payment! : null,
        spreadTotal: first && last ? last.total! - first.total! : null,
      },
    };
  }, [banks, amount, years, mode, euribor]);

  const chartData = rows.map((r) => ({ name: r.bank.shortName ?? r.bank.name, rate: r.rate! }));

  return (
    <div className="space-y-5 lg:space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Vaš kredit</CardTitle>
          <CardDescription>
            Obrok je izračunan iz objavljene obrestne mere banke za izbrano dobo pri zavarovanju s hipoteko.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <MoneyField id="c-amount" label="Znesek kredita" value={amount} onChange={setAmount} />
          <NumberField id="c-years" label="Doba odplačevanja" suffix="let" step={1} min={1} max={35} value={years} onChange={setYears} />
          <div className="space-y-1.5">
            <span className="block text-sm font-medium">Vrsta obrestne mere</span>
            <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
              <TabsList className="grid h-10 w-full grid-cols-2">
                <TabsTrigger value="fixed">Fiksna</TabsTrigger>
                <TabsTrigger value="variable">Spremenljiva</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Najnižja objavljena mera"
          value={pct(stats.lowest?.rate)}
          hint={stats.lowest ? stats.lowest.bank.name : undefined}
        />
        <Stat label="Mediana bank" value={pct(stats.median)} hint={`${rows.length} bank z objavljeno mero`} />
        <Stat
          label="Razlika v obroku"
          value={eur(stats.spreadMonthly)}
          hint="Na mesec, med najnižjo in najvišjo objavljeno mero"
        />
        <Stat
          label="Razlika v celotni dobi"
          value={eur(stats.spreadTotal)}
          hint={marketAverage != null ? `Povprečje trga (ECB): ${pct(marketAverage)}` : undefined}
        />
      </div>

      {rows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {mode === "fixed" ? "Fiksna obrestna mera po bankah" : "Spremenljiva obrestna mera po bankah"}
            </CardTitle>
            <CardDescription>
              {mode === "fixed"
                ? "Najnižja objavljena nominalna mera za izbrano dobo, v odstotkih."
                : `Euribor (6M ${pct(euribor["6M"])}, 3M ${pct(euribor["3M"])}; mesečno povprečje) + objavljeni pribitek banke.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div style={{ height: Math.max(180, rows.length * 38 + 30) }} className="w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 24, top: 0, bottom: 0 }}>
                  <CartesianGrid stroke={CHART.grid} horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, "dataMax"]}
                    tickLine={false}
                    axisLine={false}
                    tick={axisTick}
                    tickFormatter={(v: number) => `${v.toLocaleString("sl-SI")} %`}
                  />
                  <YAxis type="category" dataKey="name" width={92} tickLine={false} axisLine={false} tick={axisTick} />
                  <Tooltip {...tooltipStyle} formatter={(v: number) => [pct(v), "Obrestna mera"]} cursor={{ fill: "hsl(var(--secondary))" }} />
                  <Bar dataKey="rate" radius={[0, 6, 6, 0]} barSize={18} isAnimationActive={false}>
                    {chartData.map((d, i) => (
                      <Cell key={d.name} fill={i === 0 ? CHART.accent : CHART.light} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Primerjava ponudb</CardTitle>
          <CardDescription>Razvrščeno od najnižje obrestne mere navzgor.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Banka</TableHead>
                <TableHead className="text-right">Obr. mera</TableHead>
                <TableHead className="text-right">Obrok</TableHead>
                <TableHead className="hidden text-right md:table-cell">Skupaj obresti</TableHead>
                <TableHead className="hidden text-right md:table-cell">Odobritev</TableHead>
                <TableHead className="hidden text-right lg:table-cell">Vodenje / mesec</TableHead>
                <TableHead className="hidden text-right lg:table-cell">EOM (primer banke)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={r.bank.id}>
                  <TableCell>
                    <a href={r.bank.url} target="_blank" rel="noopener nofollow" className="font-medium hover:underline">
                      {r.bank.name}
                    </a>
                    {i === 0 && (
                      <Badge className="ml-2 align-middle" variant="secondary">
                        najnižja
                      </Badge>
                    )}
                    {r.bank.conditions && (
                      <div className="mt-0.5 max-w-xs text-xs text-muted-foreground">{r.bank.conditions}</div>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{pct(r.rate)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{eur(r.payment, 2)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">
                    {eur(r.total == null ? null : r.total - (amount || 0))}
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">{eur(r.fee)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums lg:table-cell">{eur(r.bank.monthlyFee, 2)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums lg:table-cell">
                    {pct(r.bank.eom)}
                    {r.bank.eomExample && (
                      <div className="text-xs text-muted-foreground">{r.bank.eomExample}</div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
              {missing.map((r) => (
                <TableRow key={r.bank.id} className="text-muted-foreground">
                  <TableCell>
                    <a href={r.bank.url} target="_blank" rel="noopener nofollow" className="hover:underline">
                      {r.bank.name}
                    </a>
                  </TableCell>
                  <TableCell colSpan={6} className="text-right text-xs sm:text-sm">
                    {years > r.bank.maxYears
                      ? `Najdaljša doba je ${r.bank.maxYears} let`
                      : mode === "fixed"
                        ? `Fiksne mere za ${years} let ne objavlja`
                        : "Za to dobo mere ne objavlja"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
