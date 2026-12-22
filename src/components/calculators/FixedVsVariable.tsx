"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoneyField, NumberField, ResultRow } from "@/components/field";
import { annuity } from "@/lib/loan";
import { eur, pct } from "@/lib/format";

interface Props {
  /** Latest monthly average of the 6-month Euribor, %. */
  euribor: number;
  /** Starting values, taken from the lowest published offers. */
  defaultFixed: number;
  defaultMargin: number;
}

/** Compares the instalment of a fixed-rate loan with a variable-rate one at different Euribor levels. */
export default function FixedVsVariable({ euribor, defaultFixed, defaultMargin }: Props) {
  const [amount, setAmount] = useState(150000);
  const [years, setYears] = useState(20);
  const [fixed, setFixed] = useState(defaultFixed);
  const [margin, setMargin] = useState(defaultMargin);

  const a = amount || 0;
  const y = isFinite(years) && years > 0 ? years : 1;
  const f = isFinite(fixed) ? fixed : 0;
  const m = isFinite(margin) ? margin : 0;

  const variableRate = (e: number) => Math.max(0, e) + m;
  const fixedPayment = annuity(a, f, y);
  const variablePayment = annuity(a, variableRate(euribor), y);
  const diff = variablePayment - fixedPayment;
  const breakEven = f - m;
  const steps = [-1, 1, 2, 3];

  const versus = (d: number) =>
    Math.abs(d) < 0.005 ? "enako kot fiksna" : `${eur(Math.abs(d))} ${d > 0 ? "več" : "manj"} kot fiksna`;

  return (
    <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Vaš kredit</CardTitle>
          <CardDescription>
            Začetni vrednosti sta najnižji objavljeni meri bank za 20 let. Vpišite meri iz svoje ponudbe.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MoneyField id="fv-amount" label="Znesek kredita" value={amount} onChange={setAmount} />
          <NumberField id="fv-years" label="Doba odplačila" suffix="let" step={1} min={1} max={35} value={years} onChange={setYears} />
          <NumberField id="fv-fixed" label="Fiksna obrestna mera" suffix="%" step={0.05} min={0} max={15} value={fixed} onChange={setFixed} />
          <NumberField
            id="fv-margin"
            label="Pribitek pri spremenljivi meri"
            suffix="%"
            step={0.05}
            min={0}
            max={10}
            value={margin}
            onChange={setMargin}
            hint={`Spremenljiva mera = 6-mesečni Euribor (${pct(euribor)}) + pribitek.`}
          />
        </CardContent>
      </Card>

      <Card className="border-transparent bg-secondary lg:col-span-3">
        <CardHeader>
          <CardDescription>Obrok danes: fiksna {pct(f)} in spremenljiva {pct(variableRate(euribor))}</CardDescription>
          <div className="grid grid-cols-2 gap-4 pt-1">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Fiksna</div>
              <CardTitle className="mt-1 text-3xl font-semibold tracking-tight tabular-nums md:text-5xl">
                {eur(fixedPayment)}
              </CardTitle>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Spremenljiva</div>
              <CardTitle className="mt-1 text-3xl font-semibold tracking-tight tabular-nums md:text-5xl">
                {eur(variablePayment)}
              </CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-foreground/10 text-[15px]">
          <ResultRow
            strong
            label="Razlika na mesec danes"
            value={Math.abs(diff) < 0.005 ? "ni razlike" : `spremenljiva ${versus(diff)}`}
          />
          <ResultRow
            label="Spremenljiva je cenejša, dokler je Euribor pod"
            value={breakEven > 0 ? pct(breakEven) : "nikoli"}
          />
          {steps.map((s) => {
            const p = annuity(a, variableRate(euribor + s), y);
            return (
              <ResultRow
                key={s}
                label={`Euribor ${s > 0 ? "višji" : "nižji"} za ${Math.abs(s).toLocaleString("sl-SI")} odst. ${Math.abs(s) === 1 ? "točko" : "točke"}`}
                value={`${eur(p)} (${versus(p - fixedPayment)})`}
              />
            );
          })}
          <p className="pt-4 text-xs leading-relaxed text-muted-foreground">
            Obrok pri spremenljivi meri je izračunan, kot da Euribor ostane na prikazani ravni vso dobo.
            V resnici se spreminja ob vsaki uskladitvi, zato je izračun primerjava ravni in ne napoved.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
