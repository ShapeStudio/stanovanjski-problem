"use client";

import { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MoneyField, NumberField, ResultRow } from "@/components/field";
import { annuity, effectiveRate, yearlySchedule } from "@/lib/loan";
import { CHART, axisTick, tooltipStyle } from "@/lib/chart";
import { eur, pct } from "@/lib/format";

interface Props {
  defaultRate?: number;
}

export default function LoanCalculator({ defaultRate = 3.2 }: Props) {
  const [amount, setAmount] = useState(150000);
  const [rate, setRate] = useState(defaultRate);
  const [years, setYears] = useState(25);
  const [feePct, setFeePct] = useState(0.5);
  const [monthlyCost, setMonthlyCost] = useState(0);
  const [showTable, setShowTable] = useState(false);

  const r = useMemo(() => {
    const a = amount || 0;
    const i = isFinite(rate) ? rate : 0;
    const y = isFinite(years) && years > 0 ? years : 1;
    const fee = (a * (isFinite(feePct) ? feePct : 0)) / 100;
    const cost = isFinite(monthlyCost) ? monthlyCost : 0;
    const payment = annuity(a, i, y);
    const total = payment * y * 12;
    return {
      payment,
      total,
      interest: total - a,
      fee,
      eom: effectiveRate(a, i, y, fee, cost),
      schedule: yearlySchedule(a, i, y),
      plusOne: annuity(a, i + 1, y) - payment,
    };
  }, [amount, rate, years, feePct, monthlyCost]);

  return (
    <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Podatki o kreditu</CardTitle>
          <CardDescription>Rezultat se preračuna sproti.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MoneyField id="amount" label="Znesek kredita" value={amount} onChange={setAmount} />
          <NumberField
            id="rate"
            label="Obrestna mera (letna)"
            suffix="%"
            step={0.05}
            min={0}
            max={20}
            value={rate}
            onChange={setRate}
          />
          <NumberField
            id="years"
            label="Doba odplačevanja"
            suffix="let"
            step={1}
            min={1}
            max={35}
            value={years}
            onChange={setYears}
          />
          <NumberField
            id="fee"
            label="Stroški odobritve"
            suffix="%"
            step={0.1}
            min={0}
            max={5}
            value={feePct}
            onChange={setFeePct}
            hint="Enkratni strošek banke, običajno odstotek zneska kredita."
          />
          <MoneyField
            id="monthlyCost"
            label="Mesečni stroški ob kreditu"
            value={monthlyCost}
            onChange={setMonthlyCost}
            hint="Na primer zavarovanje ali vodenje računa, če ju banka zahteva."
          />
        </CardContent>
      </Card>

      <div className="space-y-5 lg:col-span-3 lg:space-y-6">
        <Card className="border-transparent bg-secondary">
          <CardHeader>
            <CardDescription>Mesečni obrok</CardDescription>
            <CardTitle className="text-5xl font-semibold tracking-tight tabular-nums md:text-6xl">{eur(r.payment, 2)}</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-foreground/10 text-[15px]">
            <ResultRow label="Skupaj obresti" value={eur(r.interest)} />
            <ResultRow label="Stroški odobritve" value={eur(r.fee)} />
            <ResultRow label="Skupaj vračilo" value={eur(r.total + r.fee + monthlyCost * years * 12)} strong />
            <ResultRow label="Efektivna obrestna mera (EOM)" value={pct(r.eom)} />
            <ResultRow label="Če se obrestna mera dvigne za 1 odstotno točko" value={`+ ${eur(r.plusOne)} na mesec`} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Preostali dolg po letih</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[{ year: 0, balance: amount }, ...r.schedule]} margin={{ left: 0, right: 8, top: 4 }}>
                  <CartesianGrid stroke={CHART.grid} vertical={false} />
                  <XAxis dataKey="year" tickLine={false} axisLine={{ stroke: CHART.grid }} tick={axisTick} minTickGap={24} />
                  <YAxis
                    width={56}
                    tickLine={false}
                    axisLine={false}
                    tick={axisTick}
                    tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    {...tooltipStyle}
                    formatter={(v: number) => [eur(v), "Preostali dolg"]}
                    labelFormatter={(l: number) => `Po ${l}. letu`}
                  />
                  <Area isAnimationActive={false} type="monotone" dataKey="balance" stroke={CHART.accent} fill={CHART.accent} fillOpacity={0.1} strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <button
              type="button"
              onClick={() => setShowTable((s) => !s)}
              className="mt-4 inline-flex h-10 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
              aria-expanded={showTable}
            >
              {showTable ? "Skrij amortizacijski načrt" : "Pokaži amortizacijski načrt po letih"}
            </button>
            {showTable && (
              <Table className="mt-3">
                <TableHeader>
                  <TableRow>
                    <TableHead>Leto</TableHead>
                    <TableHead className="text-right">Glavnica</TableHead>
                    <TableHead className="text-right">Obresti</TableHead>
                    <TableHead className="text-right">Preostali dolg</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {r.schedule.map((row) => (
                    <TableRow key={row.year}>
                      <TableCell>{row.year}</TableCell>
                      <TableCell className="text-right tabular-nums">{eur(row.principal)}</TableCell>
                      <TableCell className="text-right tabular-nums">{eur(row.interest)}</TableCell>
                      <TableCell className="text-right tabular-nums">{eur(row.balance)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
