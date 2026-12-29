import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq, PageIntro, Prose, Section, Stat } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BANKS, BANKS_CHECKED, band } from "@/data/banks";
import { RULES } from "@/data/rules";
import { bankPath } from "@/lib/bank-pages";
import { eur, pct, slDate } from "@/lib/format";
import { annuity } from "@/lib/loan";
import { MIN_SALES, PRICED, findMunicipality, nearest, yearsLabel } from "@/lib/municipalities";

// The minimum remaining amount in the income column depends on the date.
export const revalidate = 86400;
export const dynamicParams = false;

/** Apartment sizes of the worked examples. */
const SIZES = [40, 60, 80];
/** Loan term of the worked examples. */
const YEARS = 20;
/** Below this many sales the page warns that the median is less reliable. */
const FEW_SALES = 15;

export function generateStaticParams() {
  return PRICED.map((m) => ({ obcina: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ obcina: string }> }): Promise<Metadata> {
  const m = findMunicipality((await params).obcina);
  if (!m) return {};
  return {
    title: `Cene stanovanj ${m.name}: ${eur(m.price)} na m²`,
    description: `Mediana cene stanovanja v občini ${m.name} je ${eur(m.price)} na m², izračunana iz ${m.sales.toLocaleString("sl-SI")} dejanskih prodaj v letih ${yearsLabel()} (vir GURS). Cena za 40, 60 in 80 m², obrok kredita in potreben prihodek.`,
    alternates: { canonical: `/cene-stanovanj/${m.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ obcina: string }> }) {
  const m = findMunicipality((await params).obcina);
  if (!m) notFound();

  const years = yearsLabel();
  const sales = m.sales.toLocaleString("sl-SI");
  const near = nearest(m, 6);

  // Lowest fixed rate any of the tracked banks publishes for the example term.
  const cheapest = BANKS.map((b) => ({ bank: b, rate: band(b.fixed, YEARS) }))
    .filter((x): x is { bank: (typeof BANKS)[number]; rate: number } => x.rate != null)
    .sort((a, b) => a.rate - b.rate)[0];
  const ownShare = 1 - RULES.ltvRecommended;
  const minRemaining = RULES.minRemaining;

  const examples = SIZES.map((m2) => {
    const price = m.price * m2;
    const loan = price * RULES.ltvRecommended;
    const payment = annuity(loan, cheapest.rate, YEARS);
    // Banka Slovenije limits for one borrower without other loans.
    const income = Math.max(payment / RULES.dstiMax, payment + minRemaining);
    return { m2, price, own: price - loan, loan, payment, income };
  });
  const mid = examples[1];

  return (
    <>
      <PageIntro title={`Cene stanovanj: ${m.name}`} eyebrow="Cene stanovanj po občinah">
        <p>
          Mediana cene stanovanja v občini {m.name} je {eur(m.price)} na kvadratni meter. Izračunana je iz{" "}
          {sales} dejanskih prodaj v letih {years} iz evidence trga nepremičnin GURS.
        </p>
      </PageIntro>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Mediana cene na m²" value={eur(m.price)} hint={`Prodaje stanovanj, leti ${years}`} />
        <Stat
          label="Število prodaj"
          value={sales}
          hint={m.sales < FEW_SALES ? "Malo prodaj, mediana je manj zanesljiva" : "Upoštevane v mediani"}
        />
        <Stat
          label="Mesto med občinami"
          value={`${m.rank}. od ${PRICED.length}`}
          hint="Od najdražje do najcenejše"
        />
        <Stat label={`Stanovanje ${mid.m2} m²`} value={eur(mid.price)} hint="Po mediani cene na m²" />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/kreditna-sposobnost">Izračunaj kreditno sposobnost</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/kje-si-lahko-privoscim-stanovanje">Poglej zemljevid cen</Link>
        </Button>
      </div>

      <Section
        title="Koliko stane stanovanje in kolikšen je obrok"
        description={`Cena po mediani na m², ${pct(ownShare * 100, 0)} lastnih sredstev in kredit na ${YEARS} let.`}
      >
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-2.5 sm:px-4">Velikost</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Cena</TableHead>
                  <TableHead className="hidden px-2.5 text-right md:table-cell md:px-4">Lastna sredstva</TableHead>
                  <TableHead className="hidden px-2.5 text-right md:table-cell md:px-4">Kredit</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Obrok</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Neto prihodek</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {examples.map((e) => (
                  <TableRow key={e.m2}>
                    <TableCell className="whitespace-nowrap px-2.5 sm:px-4">{e.m2} m²</TableCell>
                    <TableCell className="whitespace-nowrap px-2.5 text-right font-medium tabular-nums sm:px-4">
                      {eur(e.price)}
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap px-2.5 text-right tabular-nums md:table-cell md:px-4">
                      {eur(e.own)}
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap px-2.5 text-right tabular-nums md:table-cell md:px-4">
                      {eur(e.loan)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-2.5 text-right tabular-nums sm:px-4">
                      {eur(e.payment)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-2.5 text-right tabular-nums sm:px-4">
                      {eur(e.income)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Kredit je {pct(RULES.ltvRecommended * 100, 0)} cene, kolikor Banka Slovenije priporoča kot najvišji
          delež financiranja. Obrok je informativni izračun po najnižji fiksni obrestni meri za {YEARS} let,
          ki jo objavlja katera od spremljanih bank ({pct(cheapest.rate)},{" "}
          <Link href={bankPath(cheapest.bank.id)} className="font-medium text-primary underline underline-offset-4">
            {cheapest.bank.name}
          </Link>
          , preverjeno {slDate(BANKS_CHECKED)}), brez stroškov odobritve, vodenja in zavarovanja. Neto
          prihodek je najnižji mesečni prihodek enega kreditojemalca brez drugih kreditov, pri katerem
          obrok še ustreza pravilom Banke Slovenije: obrok največ {pct(RULES.dstiMax * 100, 0)} prihodka,
          po plačilu pa mora ostati vsaj {eur(minRemaining)}.
        </p>
      </Section>

      <Section
        title="Cene stanovanj v bližnjih občinah"
        description={`Najbližje občine z vsaj ${MIN_SALES} prodajami stanovanj.`}
      >
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-2.5 sm:px-4">Občina</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Cena na m²</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Razlika</TableHead>
                  <TableHead className="hidden px-2.5 text-right sm:table-cell sm:px-4">Prodaj</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {near.map((o) => {
                  const diff = ((o.price - m.price) / m.price) * 100;
                  return (
                    <TableRow key={o.id}>
                      <TableCell className="px-2.5 sm:px-4">
                        <Link
                          href={`/cene-stanovanj/${o.slug}`}
                          className="font-medium text-primary underline underline-offset-4"
                        >
                          {o.name}
                        </Link>
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-2.5 text-right font-medium tabular-nums sm:px-4">
                        {eur(o.price)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap px-2.5 text-right tabular-nums sm:px-4">
                        {diff > 0 ? "+" : diff < 0 ? "−" : ""}
                        {pct(Math.abs(diff), 0)}
                      </TableCell>
                      <TableCell className="hidden px-2.5 text-right tabular-nums sm:table-cell sm:px-4">
                        {o.sales.toLocaleString("sl-SI")}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Razlika je glede na mediano v občini {m.name}. Vse občine so na seznamu{" "}
          <Link href="/cene-stanovanj" className="font-medium text-primary underline underline-offset-4">
            cene stanovanj po občinah
          </Link>
          .
        </p>
      </Section>

      <Prose>
        <h2>Kako je cena izračunana</h2>
        <p>
          Cena na kvadratni meter je mediana dejanskih prodaj stanovanj v občini {m.name} iz evidence trga
          nepremičnin, ki jo vodi Geodetska uprava Republike Slovenije (GURS). Upoštevane so prodaje na
          prostem trgu iz let {years}, pri katerih je bilo prodano eno celo dokončano stanovanje brez drugih
          nepremičnin v istem poslu. Cena je pogodbena cena, deljena z uporabno površino.
        </p>
        <p>
          Mediana pomeni, da je bila polovica stanovanj prodana ceneje in polovica dražje. Novogradnje in
          stanovanja na boljših lokacijah so praviloma nad mediano, starejša in manj urejena pod njo.
          {m.sales < FEW_SALES &&
            ` V občini je bilo v tem obdobju le ${sales} takih prodaj, zato lahko že nekaj poslov mediano opazno premakne.`}
        </p>
        <h2>Ali si stanovanje tukaj lahko privoščite</h2>
        <p>
          Tabela zgoraj velja za enega kreditojemalca in najnižjo objavljeno fiksno obrestno mero. Za svoj
          prihodek, prihranke in število kreditojemalcev uporabite{" "}
          <Link href="/kreditna-sposobnost">izračun kreditne sposobnosti</Link>, na{" "}
          <Link href="/kje-si-lahko-privoscim-stanovanje">zemljevidu cen</Link> pa vidite vse občine, v
          katerih vaš proračun zadošča. Obrestne mere in stroške posameznih bank primerjajte v{" "}
          <Link href="/primerjava-stanovanjskih-kreditov">primerjavi stanovanjskih kreditov</Link>. Stroški
          nakupa, kot so davek na promet nepremičnin, notar in vpis v zemljiško knjigo, v ceni niso zajeti.
        </p>
        <p>
          Vir podatkov: Geodetska uprava Republike Slovenije, Evidenca trga nepremičnin in Register
          prostorskih enot, javno dostopni podatki na{" "}
          <a href="https://ipi.eprostor.gov.si/jgp/data" target="_blank" rel="noopener">
            portalu Prostor
          </a>
          .
        </p>
      </Prose>

      <Faq
        items={[
          {
            q: `Kakšna je cena stanovanja na m² v občini ${m.name}?`,
            a: `Mediana cene prodanih stanovanj v občini ${m.name} je ${eur(m.price)} na m². Izračunana je iz ${sales} dejanskih prodaj v letih ${years} iz evidence trga nepremičnin GURS.`,
          },
          {
            q: `Koliko stane stanovanje s ${mid.m2} m² v občini ${m.name}?`,
            a: `Po mediani cene na m² približno ${eur(mid.price)}. Cena konkretnega stanovanja je odvisna od lokacije, starosti in stanja, zato je lahko opazno višja ali nižja.`,
          },
          {
            q: "Ali so to oglaševane ali dosežene cene?",
            a: "Dosežene. Cene so izračunane iz pogodbenih cen dejanskih prodaj stanovanj, ki jih v evidenci trga nepremičnin zbira Geodetska uprava Republike Slovenije, ne iz oglasov.",
          },
        ]}
      />
    </>
  );
}
