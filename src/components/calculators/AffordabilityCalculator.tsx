"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MoneyField, NumberField, ResultRow } from "@/components/field";
import { RULES } from "@/data/rules";
import { budget } from "@/lib/affordability";
import { annuity } from "@/lib/loan";
import { eur, pct } from "@/lib/format";

interface Props {
  defaultRate?: number;
}

/** How much loan and property a household can afford under the Banka Slovenije limits. */
export default function AffordabilityCalculator({ defaultRate = 3.2 }: Props) {
  const [income, setIncome] = useState(2400);
  const [borrowers, setBorrowers] = useState(1);
  const [debts, setDebts] = useState(0);
  const [savings, setSavings] = useState(40000);
  const [rate, setRate] = useState(defaultRate);
  const [years, setYears] = useState(25);
  const [sqm, setSqm] = useState(4000);

  const r = useMemo(() => {
    const i = isFinite(rate) ? rate : 0;
    const y = isFinite(years) && years > 0 ? years : 1;
    const { payment, loan, price, limitedBy } = budget({ income, borrowers, debts, savings, ratePct: rate, years });
    return {
      payment,
      loan,
      price,
      limitedBy,
      ltv: price > 0 ? loan / price : 0,
      ownShareNeeded: loan / RULES.ltvRecommended - loan,
      stressed: annuity(loan, i + 2, y),
      area: sqm > 0 ? price / sqm : 0,
    };
  }, [income, borrowers, debts, savings, rate, years, sqm]);

  return (
    <div className="grid gap-5 lg:grid-cols-5 lg:gap-6">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Vaši podatki</CardTitle>
          <CardDescription>Vnesenih podatkov ne shranjujemo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <MoneyField
            id="a-income"
            label="Neto mesečni prihodek"
            value={income}
            onChange={setIncome}
            hint="Skupaj za vse kreditojemalce, brez povračil stroškov za prevoz in prehrano."
          />
          <NumberField id="a-borrowers" label="Število kreditojemalcev" step={1} min={1} max={4} value={borrowers} onChange={setBorrowers} />
          <MoneyField
            id="a-debts"
            label="Obstoječi mesečni obroki"
            value={debts}
            onChange={setDebts}
            hint="Krediti, lizing in druge redne obveznosti do bank."
          />
          <MoneyField id="a-savings" label="Prihranki za polog" value={savings} onChange={setSavings} />
          <NumberField id="a-rate" label="Obrestna mera" suffix="%" step={0.05} min={0} max={20} value={rate} onChange={setRate} />
          <NumberField id="a-years" label="Doba odplačevanja" suffix="let" step={1} min={1} max={30} value={years} onChange={setYears} />
          <MoneyField
            id="a-sqm"
            label="Cena kvadratnega metra"
            value={sqm}
            onChange={setSqm}
            hint="Vnesite ceno za kraj, kjer iščete nepremičnino."
          />
        </CardContent>
      </Card>

      <div className="space-y-5 lg:col-span-3 lg:space-y-6">
        <Card className="border-transparent bg-secondary">
          <CardHeader>
            <CardDescription>Nepremičnina do vrednosti</CardDescription>
            <CardTitle className="text-5xl font-semibold tracking-tight tabular-nums md:text-6xl">{eur(r.price)}</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-foreground/10 text-[15px]">
            <ResultRow label="Najvišji kredit" value={eur(r.loan)} strong />
            <ResultRow label="Najvišji mesečni obrok" value={eur(r.payment)} />
            <ResultRow label="Vaš polog" value={eur(savings || 0)} />
            <ResultRow
              label={`Približna velikost pri ${eur(sqm || 0)} / m²`}
              value={`${r.area.toLocaleString("sl-SI", { maximumFractionDigits: 0 })} m²`}
            />
            <ResultRow label="Obrok, če bi bila obrestna mera višja za 2 odstotni točki" value={eur(r.stressed)} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Kaj omejuje vaš kredit</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[15px] leading-relaxed text-muted-foreground">
            {r.limitedBy === "none" && (
              <p>
                Pri teh podatkih kredita po pravilih Banke Slovenije ni mogoče dobiti: po plačilu obstoječih
                obveznosti vam mora ostati najmanj {eur(RULES.minRemaining)} na kreditojemalca.
              </p>
            )}
            {r.limitedBy === "dsti" && (
              <p>
                Vsi vaši obroki skupaj smejo znašati največ {pct(RULES.dstiMax * 100, 0)} neto prihodka. To je
                omejitev, ki določa vaš najvišji obrok.
              </p>
            )}
            {r.limitedBy === "remaining" && (
              <p>
                Po plačilu vseh obrokov vam mora ostati najmanj {eur(RULES.minRemaining)} na kreditojemalca.
                To je omejitev, ki določa vaš najvišji obrok.
              </p>
            )}
            {r.loan > 0 && r.ltv > RULES.ltvRecommended && (
              <p>
                Kredit bi pokril {pct(r.ltv * 100, 0)} vrednosti nepremičnine. Banka Slovenije bankam priporoča
                največ {pct(RULES.ltvRecommended * 100, 0)}, zato banka lahko zahteva večji polog (za ta kredit
                približno {eur(r.ownShareNeeded)}) ali dodatno zavarovanje.
              </p>
            )}
            <p>
              Naslednji korak:{" "}
              <Link href="/primerjava-stanovanjskih-kreditov" className="font-medium text-primary underline underline-offset-4">
                primerjajte obrestne mere bank
              </Link>
              .
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
