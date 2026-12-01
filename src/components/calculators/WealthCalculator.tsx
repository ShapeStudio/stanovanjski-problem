"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoneyField, NumberField, ResultRow } from "@/components/field";
import { CHART, axisTick, tooltipStyle } from "@/lib/chart";
import { eur } from "@/lib/format";

export default function WealthCalculator() {
  const [capital, setCapital] = useState(10000);
  const [monthly, setMonthly] = useState(300);
  const [returnRate, setReturnRate] = useState(7);
  const [cost, setCost] = useState(0.2);
  const [years, setYears] = useState(10);

  const r = useMemo(() => {
    const y = isFinite(years) && years > 0 ? Math.min(Math.round(years), 60) : 1;
    const net = ((isFinite(returnRate) ? returnRate : 0) - (isFinite(cost) ? cost : 0)) / 100;
    const rows = [{ year: 0, value: capital || 0, paid: capital || 0 }];
    for (let i = 1; i <= y; i++) {
      const prev = rows[i - 1];
      rows.push({
        year: i,
        value: prev.value * (1 + net) + (monthly || 0) * 12,
        paid: prev.paid + (monthly || 0) * 12,
      });
    }
    const end = rows[rows.length - 1];
    return { rows, end: end.value, paid: end.paid, gain: end.value - end.paid };
  }, [capital, monthly, returnRate, cost, years]);

  return (
    <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Vaše varčevanje</CardTitle>
          <CardDescription>Rezultat se preračuna sproti.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MoneyField id="capital" label="Trenutni prihranki" value={capital} onChange={setCapital} />
          <MoneyField id="monthly" label="Mesečni vložek" value={monthly} onChange={setMonthly} />
          <NumberField
            id="returnRate"
            label="Pričakovani letni donos"
            suffix="%"
            step={0.5}
            min={0}
            max={30}
            value={returnRate}
            onChange={setReturnRate}
            hint="Donos ni zajamčen. Vnesite svojo oceno; pretekli donosi ne napovedujejo prihodnjih."
          />
          <NumberField
            id="cost"
            label="Letni stroški sklada"
            suffix="%"
            step={0.05}
            min={0}
            max={5}
            value={cost}
            onChange={setCost}
          />
          <NumberField id="wyears" label="Obdobje" suffix="let" step={1} min={1} max={60} value={years} onChange={setYears} />
        </CardContent>
      </Card>

      <div className="space-y-5 lg:col-span-3 lg:space-y-6">
        <Card className="border-transparent bg-secondary">
          <CardHeader>
            <CardDescription>Premoženje po {r.rows.length - 1} letih</CardDescription>
            <CardTitle className="text-5xl font-semibold tracking-tight tabular-nums md:text-6xl">{eur(r.end)}</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-foreground/10 text-[15px]">
            <ResultRow label="Skupaj vplačano" value={eur(r.paid)} />
            <ResultRow label="Donos" value={eur(r.gain)} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Rast premoženja</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={r.rows} margin={{ left: 0, right: 8, top: 4 }}>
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
                    formatter={(v: number, name: string) => [eur(v), name]}
                    labelFormatter={(l: number) => `Leto ${l}`}
                  />
                  <Area isAnimationActive={false} type="monotone" dataKey="value" name="Premoženje" stroke={CHART.accent} fill={CHART.accent} fillOpacity={0.1} strokeWidth={2.5} />
                  <Area isAnimationActive={false} type="monotone" dataKey="paid" name="Vplačano" stroke={CHART.grey} fill={CHART.grey} fillOpacity={0.08} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
