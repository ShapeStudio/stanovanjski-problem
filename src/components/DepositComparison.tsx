"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MoneyField } from "@/components/field";
import { Stat } from "@/components/page-shell";
import { DEPOSIT_TERMS, depositInterest, depositRate, type DepositOffer } from "@/data/deposits";
import { eur, pct } from "@/lib/format";

interface Row {
  offer: DepositOffer;
  rate: number | null;
  interest: number | null;
  belowMin: boolean;
}

export default function DepositComparison({ offers }: { offers: DepositOffer[] }) {
  const [amount, setAmount] = useState(10000);
  const [days, setDays] = useState(396);
  const term = DEPOSIT_TERMS.find((t) => t.days === days) ?? DEPOSIT_TERMS[0];

  const { rows, missing, best, spread } = useMemo(() => {
    const a = amount || 0;
    const all: Row[] = offers.map((offer) => {
      const rate = depositRate(offer, days);
      return {
        offer,
        rate,
        interest: rate == null ? null : depositInterest(a, rate, days),
        belowMin: offer.minAmount != null && a > 0 && a < offer.minAmount,
      };
    });
    const withRate = all.filter((r) => r.rate != null).sort((x, z) => z.rate! - x.rate!);
    const first = withRate[0] ?? null;
    const last = withRate[withRate.length - 1] ?? null;
    return {
      rows: withRate,
      missing: all.filter((r) => r.rate == null),
      best: first,
      spread: first && last ? first.interest! - last.interest! : null,
    };
  }, [offers, amount, days]);

  return (
    <div className="space-y-5 lg:space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Vaš depozit</CardTitle>
          <CardDescription>
            Obresti so izračunane iz objavljene letne obrestne mere banke za izbrano dobo vezave.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <MoneyField id="d-amount" label="Znesek depozita" value={amount} onChange={setAmount} />
          <div className="space-y-2">
            <span className="block text-sm font-medium">Doba vezave</span>
            <Tabs value={String(days)} onValueChange={(v) => setDays(Number(v))}>
              <TabsList className="grid h-auto w-full grid-cols-3 gap-1 sm:grid-cols-6">
                {DEPOSIT_TERMS.map((t) => (
                  <TabsTrigger key={t.days} value={String(t.days)} className="h-9 px-1.5">
                    {t.short}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label={`Najvišja objavljena mera, ${term.label}`}
          value={pct(best?.rate)}
          hint={best ? best.offer.name : undefined}
        />
        <Stat
          label="Obresti pri tej meri"
          value={eur(best?.interest, 2)}
          hint="Do konca vezave, pred davkom"
        />
        <Stat
          label="Razlika med bankami"
          value={eur(spread, 2)}
          hint={`Med najvišjo in najnižjo mero, ${rows.length} bank`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Obrestne mere za depozit, {term.label}</CardTitle>
          <CardDescription>Razvrščeno od najvišje obrestne mere navzdol.</CardDescription>
        </CardHeader>
        <CardContent className="px-0 sm:px-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Banka</TableHead>
                <TableHead className="text-right">Obr. mera</TableHead>
                <TableHead className="text-right">Obresti</TableHead>
                <TableHead className="hidden text-right md:table-cell">Najnižji znesek</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={r.offer.id}>
                  <TableCell>
                    <a href={r.offer.url} target="_blank" rel="noopener nofollow" className="font-medium hover:underline">
                      {r.offer.name}
                    </a>
                    {i === 0 && (
                      <Badge className="ml-2 align-middle" variant="secondary">
                        najvišja
                      </Badge>
                    )}
                    {r.offer.note && (
                      <div className="mt-0.5 max-w-xs text-xs text-muted-foreground">{r.offer.note}</div>
                    )}
                    {r.belowMin && (
                      <div className="mt-0.5 text-xs text-muted-foreground">
                        Najnižji znesek vezave je {eur(r.offer.minAmount)}.
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{pct(r.rate)}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{eur(r.interest, 2)}</TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">
                    {r.offer.minAmount == null ? "ni objavljen" : eur(r.offer.minAmount)}
                  </TableCell>
                </TableRow>
              ))}
              {missing.map((r) => (
                <TableRow key={r.offer.id} className="text-muted-foreground">
                  <TableCell>
                    <a href={r.offer.url} target="_blank" rel="noopener nofollow" className="hover:underline">
                      {r.offer.name}
                    </a>
                  </TableCell>
                  <TableCell colSpan={3} className="text-right text-xs sm:text-sm">
                    Za to dobo mere ne objavlja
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
