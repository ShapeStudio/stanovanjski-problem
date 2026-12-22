import type { Metadata } from "next";
import Link from "next/link";
import BankComparison from "@/components/BankComparison";
import RateHistoryChart from "@/components/charts/RateHistoryChart";
import { Faq, PageIntro, Prose, Section, Stat } from "@/components/page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BANKS, BANKS_CHECKED } from "@/data/banks";
import { CHART } from "@/lib/chart";
import { getSeries, joinSeries, latest } from "@/lib/ecb";
import { bankPath } from "@/lib/bank-pages";
import { pct, period, slDate } from "@/lib/format";

// Refresh the ECB statistics once a day.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Primerjava stanovanjskih kreditov: obrestne mere bank",
  description:
    "Trenutne obrestne mere za stanovanjski kredit po bankah v Sloveniji: fiksna in spremenljiva mera, stroški odobritve, EOM in izračun obroka za vaš znesek.",
  alternates: { canonical: "/primerjava-stanovanjskih-kreditov" },
};

export default async function Page() {
  const [si, ea, aprc, variable, fixedLong, e6, e3] = await Promise.all([
    getSeries("siHousing", 60),
    getSeries("eaHousing", 60),
    getSeries("siHousingAprc", 60),
    getSeries("siVariable", 60),
    getSeries("siFixedLong", 60),
    getSeries("euribor6m", 3),
    getSeries("euribor3m", 3),
  ]);
  const lSi = latest(si);
  const lEa = latest(ea);
  const lAprc = latest(aprc);
  const lVar = latest(variable);
  const lFix = latest(fixedLong);
  const euribor = { "6M": latest(e6)?.value ?? 0, "3M": latest(e3)?.value ?? 0 };
  const checked = slDate(BANKS_CHECKED);

  return (
    <>
      <PageIntro title="Primerjava stanovanjskih kreditov" eyebrow="Obrestne mere bank">
        <p>
          Objavljene obrestne mere za stanovanjski kredit pri {BANKS.length} bankah in hranilnicah v
          Sloveniji, preračunane v obrok za vaš znesek in dobo. Podatki so iz cenikov in kalkulatorjev
          bank, preverjeni {checked}.
        </p>
      </PageIntro>

      <BankComparison banks={BANKS} euribor={euribor} marketAverage={lSi?.value ?? null} />

      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Prikazane so mere, ki jih banke objavljajo za stranke z izpolnjenimi pogoji iz stolpca Banka
        (praviloma plača pri banki, ponekod tudi zavarovanje). Za nekomitente so mere običajno višje za
        približno eno odstotno točko. Primeri EOM so primeri bank za različne zneske in dobe, zato med
        seboj niso neposredno primerljivi.
      </p>

      <Section
        title="Kaj se dogaja na trgu"
        description="Povprečne obrestne mere za nove stanovanjske kredite, po uradni statistiki."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Povprečje, Slovenija"
            value={pct(lSi?.value)}
            hint={lSi ? `Novi krediti, ${period(lSi.period, true)}` : undefined}
          />
          <Stat label="Povprečje, evrsko območje" value={pct(lEa?.value)} hint={lEa ? period(lEa.period, true) : undefined} />
          <Stat label="Povprečni EOM, Slovenija" value={pct(lAprc?.value)} hint="Obrestna mera s stroški" />
          <Stat
            label="Fiksna nad 10 let"
            value={pct(lFix?.value)}
            hint={lVar ? `Spremenljiva: ${pct(lVar.value)}` : undefined}
          />
        </div>

        <div className="mt-5 grid gap-5 lg:mt-6 lg:grid-cols-2 lg:gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Slovenija in evrsko območje</CardTitle>
              <CardDescription>Povprečna obrestna mera za nove stanovanjske kredite, zadnjih 5 let.</CardDescription>
            </CardHeader>
            <CardContent>
              <RateHistoryChart
                height={280}
                data={joinSeries({ si, ea })}
                lines={[
                  { key: "si", label: "Slovenija", color: CHART.accent },
                  { key: "ea", label: "Evrsko območje", color: CHART.grey, dashed: true },
                ]}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Fiksna in spremenljiva mera v Sloveniji</CardTitle>
              <CardDescription>Fiksna za več kot 10 let v primerjavi s spremenljivo, zadnjih 5 let.</CardDescription>
            </CardHeader>
            <CardContent>
              <RateHistoryChart
                height={280}
                data={joinSeries({ fixedLong, variable })}
                lines={[
                  { key: "fixedLong", label: "Fiksna nad 10 let", color: CHART.accent },
                  { key: "variable", label: "Spremenljiva", color: CHART.amber },
                ]}
              />
            </CardContent>
          </Card>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Vir: Evropska centralna banka, statistika obrestnih mer denarnih finančnih institucij. Podatki se
          osvežujejo samodejno.
        </p>
      </Section>

      <Section title="Viri po bankah" description={`Vse mere so iz javnih objav bank, prebrane ${checked}.`}>
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Banka</TableHead>
                  <TableHead>Fiksna mera</TableHead>
                  <TableHead>Pribitek</TableHead>
                  <TableHead className="hidden md:table-cell">Vir</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {BANKS.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium">
                      <Link href={bankPath(b.id)} className="underline-offset-4 hover:underline">
                        {b.name}
                      </Link>
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {pct(b.fixed[0].value)}
                      {b.fixed.length > 1 && ` do ${pct(b.fixed[b.fixed.length - 1].value)}`}
                    </TableCell>
                    <TableCell className="tabular-nums">
                      {b.variableRef} Euribor + {pct(b.margin[0].value, 2)}
                      {b.margin.length > 1 && ` do ${pct(b.margin[b.margin.length - 1].value, 2)}`}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <a href={b.source} target="_blank" rel="noopener nofollow" className="text-primary underline underline-offset-4">
                        {b.source.endsWith(".pdf") ? "Cenik (PDF)" : "Spletna stran banke"}
                      </a>
                      {b.sourceDate && <span className="text-muted-foreground">, velja od {b.sourceDate}</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Section>

      <Prose>
        <h2>Kako primerjati stanovanjske kredite</h2>
        <p>
          Obrestna mera je le del cene kredita. Pri primerjavi ponudb preverite še stroške odobritve,
          mesečne stroške vodenja kredita, obvezni račun ali paket pri banki in zavarovanje. Vse to skupaj
          izraža EOM, zato od vsake banke zahtevajte informativni izračun za enak znesek in enako dobo ter
          primerjajte EOM in skupni znesek vračila.
        </p>
        <h2>Fiksna ali spremenljiva obrestna mera</h2>
        <p>
          Fiksna mera pomeni enak obrok do konca odplačevanja. Spremenljiva mera je vsota{" "}
          <Link href="/euribor">Euriborja</Link> in pribitka banke: začetni obrok je lahko nižji ali višji od
          fiksnega, odvisno od trenutnega Euriborja, pozneje pa se spreminja skupaj z njim. Več bank fiksno
          mero ponuja le do 10 ali 20 let; za daljše dobe je pogosto na voljo samo spremenljiva ali
          kombinirana mera. Obrok pri obeh in mere po bankah primerja stran{" "}
          <Link href="/fiksna-ali-spremenljiva-obrestna-mera">fiksna ali spremenljiva obrestna mera</Link>.
        </p>
        <h2>Zakaj se vaša ponudba lahko razlikuje</h2>
        <p>
          Banke mero prilagodijo vaši boniteti, višini pologa, vrsti zavarovanja kredita in temu, ali ste
          njihova stranka. Objavljene mere so zato izhodišče za pogovor z banko. Koliko kredita lahko
          dobite, preverite v <Link href="/kreditna-sposobnost">izračunu kreditne sposobnosti</Link>, obrok
          za poljubno mero pa v <Link href="/izracun-kredita">izračunu kredita</Link>.
        </p>
      </Prose>

      <Faq
        items={[
          {
            q: "Katera banka ima najugodnejši stanovanjski kredit?",
            a: "Odvisno od zneska, dobe in vrste obrestne mere. V primerjavi vnesite svoj znesek in dobo, tabela pa razvrsti banke od najnižje objavljene obrestne mere navzgor. Končno ponudbo vedno primerjajte po EOM.",
          },
          {
            q: "Kako pogosto so podatki osveženi?",
            a: `Mere bank so bile nazadnje preverjene ${checked} v javno objavljenih cenikih in kalkulatorjih bank. Tržna statistika Evropske centralne banke se osvežuje samodejno.`,
          },
          {
            q: "Ali so prikazane mere zavezujoče?",
            a: "Ne. Gre za javno objavljene mere bank za stranke, ki izpolnjujejo navedene pogoje. Zavezujočo ponudbo pripravi banka na podlagi vaše vloge.",
          },
        ]}
      />
    </>
  );
}
