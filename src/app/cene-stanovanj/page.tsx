import type { Metadata } from "next";
import Link from "next/link";
import { Faq, PageIntro, Prose, Section, Stat } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { eur } from "@/lib/format";
import { MIN_SALES, MUNICIPALITY_COUNT, PRICED, TOTAL_SALES, yearsLabel } from "@/lib/municipalities";

/** Apartment size of the worked example in the table. */
const EXAMPLE_M2 = 60;

const years = yearsLabel();
const top = PRICED[0];
const bottom = PRICED[PRICED.length - 1];
const sales = TOTAL_SALES.toLocaleString("sl-SI");

export const metadata: Metadata = {
  title: `Cene stanovanj po občinah ${years}: cena na m²`,
  description: `Cene nepremičnin v Sloveniji po občinah: mediana cene stanovanja na m² iz ${sales} dejanskih prodaj v letih ${years}. Od ${eur(bottom.price)} do ${eur(top.price)} na m², vir GURS.`,
  alternates: { canonical: "/cene-stanovanj" },
};

export default function Page() {
  return (
    <>
      <PageIntro title="Cene stanovanj po občinah" eyebrow="Cene nepremičnin v Sloveniji">
        <p>
          Koliko stane kvadratni meter stanovanja v posamezni občini. Cene so mediane dejanskih prodaj iz
          evidence trga nepremičnin GURS za leti {years}, ne oglaševane cene.
        </p>
      </PageIntro>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Najdražja občina" value={eur(top.price)} hint={`${top.name}, mediana na m²`} />
        <Stat label="Najcenejša občina" value={eur(bottom.price)} hint={`${bottom.name}, mediana na m²`} />
        <Stat label="Upoštevanih prodaj" value={sales} hint={`Stanovanja, leti ${years}`} />
        <Stat
          label="Občin s ceno"
          value={`${PRICED.length} od ${MUNICIPALITY_COUNT}`}
          hint={`Vsaj ${MIN_SALES} prodaj v občini`}
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/kje-si-lahko-privoscim-stanovanje">Poglej zemljevid cen</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/kreditna-sposobnost">Izračunaj kreditno sposobnost</Link>
        </Button>
      </div>

      <Section
        title="Cena stanovanja na m² po občinah"
        description={`Od najdražje do najcenejše občine. Cena stanovanja je mediana na m², pomnožena s ${EXAMPLE_M2} m².`}
      >
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10 px-2.5 text-right sm:px-4">#</TableHead>
                  <TableHead className="px-2.5 sm:px-4">Občina</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Cena na m²</TableHead>
                  <TableHead className="hidden px-2.5 text-right sm:table-cell sm:px-4">
                    Stanovanje {EXAMPLE_M2} m²
                  </TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Prodaj</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {PRICED.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="px-2.5 text-right tabular-nums text-muted-foreground sm:px-4">
                      {m.rank}
                    </TableCell>
                    <TableCell className="px-2.5 sm:px-4">
                      <Link
                        href={`/cene-stanovanj/${m.slug}`}
                        className="font-medium text-primary underline underline-offset-4"
                      >
                        {m.name}
                      </Link>
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-2.5 text-right font-medium tabular-nums sm:px-4">
                      {eur(m.price)}
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap px-2.5 text-right tabular-nums sm:table-cell sm:px-4">
                      {eur(m.price * EXAMPLE_M2)}
                    </TableCell>
                    <TableCell className="px-2.5 text-right tabular-nums sm:px-4">
                      {m.sales.toLocaleString("sl-SI")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          V občinah z malo prodajami lahko nekaj poslov mediano opazno premakne, zato je ob ceni navedeno
          število prodaj. Občine z manj kot {MIN_SALES} prodajami stanovanj niso na seznamu.
        </p>
      </Section>

      <Prose>
        <h2>Od kod so cene</h2>
        <p>
          Cena na kvadratni meter je mediana dejanskih prodaj stanovanj iz evidence trga nepremičnin, ki jo
          vodi Geodetska uprava Republike Slovenije (GURS). Upoštevanih je {sales} prodaj iz let {years}:
          prodaje na prostem trgu, pri katerih je bilo prodano eno celo dokončano stanovanje brez drugih
          nepremičnin v istem poslu. Cena je pogodbena cena, deljena z uporabno površino.
        </p>
        <p>
          Mediana pomeni, da je bila polovica stanovanj prodana ceneje in polovica dražje. Novogradnje in
          stanovanja v središčih mest so praviloma nad mediano, starejša in manj urejena pod njo. Seznam
          zato pokaže raven cen v občini, ne pa cene konkretnega stanovanja.
        </p>
        <h2>Katere občine si lahko privoščite</h2>
        <p>
          Na <Link href="/kje-si-lahko-privoscim-stanovanje">zemljevidu cen stanovanj</Link> vnesete
          prihodek, prihranke in želeno velikost, zemljevid pa obarva občine, v katerih vaš proračun
          zadošča. Najvišji kredit po pravilih Banke Slovenije preverite v{" "}
          <Link href="/kreditna-sposobnost">izračunu kreditne sposobnosti</Link>, ponudbe bank pa v{" "}
          <Link href="/primerjava-stanovanjskih-kreditov">primerjavi stanovanjskih kreditov</Link>.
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
            q: "Kje v Sloveniji so stanovanja najdražja?",
            a: `Po prodajah iz let ${years} je mediana cene stanovanja najvišja v občini ${top.name}, ${eur(top.price)} na m² (${top.sales.toLocaleString("sl-SI")} prodaj). Sledita ${PRICED[1].name} (${eur(PRICED[1].price)} na m²) in ${PRICED[2].name} (${eur(PRICED[2].price)} na m²).`,
          },
          {
            q: "Kje so stanovanja najcenejša?",
            a: `Med občinami z vsaj ${MIN_SALES} prodajami je mediana najnižja v občini ${bottom.name}, ${eur(bottom.price)} na m² (${bottom.sales.toLocaleString("sl-SI")} prodaj).`,
          },
          {
            q: "Ali so to oglaševane ali dosežene cene?",
            a: "Dosežene. Cene so izračunane iz pogodbenih cen dejanskih prodaj stanovanj, ki jih v evidenci trga nepremičnin zbira Geodetska uprava Republike Slovenije, ne iz oglasov.",
          },
          {
            q: "Zakaj moje občine ni na seznamu?",
            a: `V občini je bilo v letih ${years} manj kot ${MIN_SALES} primerljivih prodaj stanovanj, zato mediana ne bi bila zanesljiva. V manjših občinah se pogosteje prodajajo hiše kot stanovanja.`,
          },
        ]}
      />
    </>
  );
}
