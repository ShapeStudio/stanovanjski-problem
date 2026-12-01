"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoneyField, NumberField, ResultRow } from "@/components/field";
import { annuity } from "@/lib/loan";
import { eur, pct } from "@/lib/format";

/** Shows how a variable-rate instalment moves with Euribor. */
export default function EuriborImpact({ euribor }: { euribor: number }) {
  const [amount, setAmount] = useState(150000);
  const [years, setYears] = useState(25);
  const [margin, setMargin] = useState(1.5);

  const a = amount || 0;
  const y = isFinite(years) && years > 0 ? years : 1;
  const m = isFinite(margin) ? margin : 0;
  const base = Math.max(0, euribor) + m;
  const now = annuity(a, base, y);
  const steps = [-1, -0.5, 0.5, 1, 2];

  return (
    <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Vaš kredit</CardTitle>
          <CardDescription>Spremenljiva obrestna mera = Euribor + pribitek banke.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MoneyField id="e-amount" label="Preostali znesek kredita" value={amount} onChange={setAmount} />
          <NumberField id="e-years" label="Preostala doba" suffix="let" step={1} min={1} max={35} value={years} onChange={setYears} />
          <NumberField id="e-margin" label="Pribitek banke" suffix="%" step={0.05} min={0} max={10} value={margin} onChange={setMargin} />
        </CardContent>
      </Card>
      <Card className="border-transparent bg-secondary lg:col-span-3">
        <CardHeader>
          <CardDescription>Obrok pri trenutnem 6-mesečnem Euriborju ({pct(euribor)})</CardDescription>
          <CardTitle className="text-5xl font-semibold tracking-tight tabular-nums md:text-6xl">{eur(now, 2)}</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-foreground/10 text-[15px]">
          <ResultRow label="Skupna obrestna mera" value={pct(base)} />
          {steps.map((s) => {
            const p = annuity(a, Math.max(0, euribor + s) + m, y);
            const diff = p - now;
            return (
              <ResultRow
                key={s}
                label={`Euribor ${s > 0 ? "višji" : "nižji"} za ${Math.abs(s).toLocaleString("sl-SI")} odstotne točke`}
                value={`${eur(p, 2)} (${diff > 0 ? "+" : "−"} ${eur(Math.abs(diff))})`}
              />
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
