import type { Metadata } from "next";
import Link from "next/link";
import FixedVsVariable from "@/components/calculators/FixedVsVariable";
import RateHistoryChart from "@/components/charts/RateHistoryChart";
import { Faq, PageIntro, Prose, Section, Stat } from "@/components/page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BANKS, BANKS_CHECKED, band, type BankOffer } from "@/data/banks";
import { bankPath } from "@/lib/bank-pages";
import { CHART } from "@/lib/chart";
import { getSeries, joinSeries, latest } from "@/lib/ecb";
import { pct, period, slDate } from "@/lib/format";

// Refresh the ECB statistics once a day.
export const revalidate = 86400;

/** Term used for the bank-by-bank comparison and the calculator defaults. */
const YEARS = 20;

export const metadata: Metadata = {
  title: "Fiksna ali spremenljiva obrestna mera: primerjava in izračun",
  description:
    "Fiksna ali spremenljiva obrestna mera za stanovanjski kredit? Primerjava objavljenih mer po bankah, izračun obroka pri različnem Euriborju in gibanje obeh mer v Sloveniji.",
  alternates: { canonical: "/fiksna-ali-spremenljiva-obrestna-mera" },
};

function points(value: number): string {
  return value.toLocaleString("sl-SI", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
}

export default async function Page() {
  const [e6, e3, variable, fixedLong] = await Promise.all([
    getSeries("euribor6m", 120),
    getSeries("euribor3m", 3),
    getSeries("siVariable", 120),
    getSeries("siFixedLong", 120),
  ]);
  const l6 = latest(e6);
  const euribor = { "6M": l6?.value ?? null, "3M": latest(e3)?.value ?? null };
  const lVar = latest(variable);
  const lFix = latest(fixedLong);
  const checked = slDate(BANKS_CHECKED);

  const variableToday = (b: BankOffer) => {
    const m = band(b.margin, YEARS);
    const e = euribor[b.variableRef];
    return m == null || e == null ? null : Math.max(0, e) + m;
  };

  const rows = BANKS.map((b) => {
    const fixed = band(b.fixed, YEARS);
    const vari = variableToday(b);
    return { bank: b, fixed, margin: band(b.margin, YEARS), vari, diff: fixed != null && vari != null ? fixed - vari : null };
  }).sort((a, b) => (a.fixed ?? 99) - (b.fixed ?? 99));

  const withFixed = rows.filter((r) => r.fixed != null);
  const bestFixed = withFixed[0] ?? null;
  const bestVariable = rows.filter((r) => r.vari != null).sort((a, b) => a.vari! - b.vari!)[0] ?? null;
  const lowestMargin = Math.min(...rows.filter((r) => r.margin != null).map((r) => r.margin!));
  const fixedLonger = BANKS.filter((b) => b.fixed[b.fixed.length - 1].maxYears > YEARS).length;
  const fixedShorter = BANKS.length - withFixed.length;

  return (
    <>
      <PageIntro title="Fiksna ali spremenljiva obrestna mera" eyebrow="Stanovanjski kredit">
        <p>
          Fiksna mera pomeni enak obrok do konca odplačevanja, spremenljiva se giblje z Euriborjem. Spodaj
          so objavljene mere {BANKS.length} bank za obe možnosti, izračun obroka pri različnem Euriborju in
          gibanje obeh mer v Sloveniji.
        </p>
      </PageIntro>

      <p className="mb-3 text-sm text-muted-foreground">
        Najnižje objavljene mere za kredit na {YEARS} let, preverjeno {checked}.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Najnižja fiksna mera"
          value={pct(bestFixed?.fixed)}
          hint={bestFixed ? bestFixed.bank.name : undefined}
        />
        <Stat
          label="Najnižja spremenljiva mera danes"
          value={pct(bestVariable?.vari)}
          hint={
            bestVariable
              ? `${bestVariable.bank.name}: ${bestVariable.bank.variableRef} Euribor + ${points(bestVariable.margin!)}`
              : undefined
          }
        />
        <Stat
          label="6-mesečni Euribor"
          value={pct(l6?.value)}
          hint={l6 ? `Mesečno povprečje, ${period(l6.period, true)}` : undefined}
        />
      </div>

      <Section
        title="Primerjajte obrok"
        description="Koliko bi plačevali pri fiksni in koliko pri spremenljivi meri ter pri katerem Euriborju se izenačita."
      >
        {l6 && bestFixed?.fixed != null && isFinite(lowestMargin) && (
          <FixedVsVariable
            euribor={Math.round(l6.value * 100) / 100}
            defaultFixed={bestFixed.fixed}
            defaultMargin={lowestMargin}
          />
        )}
      </Section>

      <Section
        title="Fiksna in spremenljiva mera po bankah"
        description={`Objavljene mere za kredit na ${YEARS} let. Spremenljiva mera je referenčni Euribor banke in njen pribitek.`}
      >
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Banka</TableHead>
                  <TableHead className="text-right">Fiksna</TableHead>
                  <TableHead className="text-right">Spremenljiva danes</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">Pribitek</TableHead>
                  <TableHead className="hidden text-right md:table-cell">Razlika</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => (
                  <TableRow key={r.bank.id}>
                    <TableCell className="font-medium">
                      <Link href={bankPath(r.bank.id)} className="underline-offset-4 hover:underline">
                        {r.bank.shortName ?? r.bank.name}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{pct(r.fixed)}</TableCell>
                    <TableCell className="text-right tabular-nums">{pct(r.vari)}</TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">
                      {r.margin == null ? "–" : `${r.bank.variableRef} + ${points(r.margin)}`}
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">
                      {r.diff == null
                        ? "–"
                        : `${r.diff >= 0 ? "+" : "−"}${Math.abs(r.diff).toLocaleString("sl-SI", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} odst. točke`}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Razlika pove, za koliko je fiksna mera višja (+) ali nižja (−) od današnje spremenljive. Znak
          »–« pomeni, da banka fiksne mere za {YEARS} let ne objavlja. Mere veljajo za stranke, ki
          izpolnjujejo pogoje banke; podrobnosti in viri so v{" "}
          <Link href="/primerjava-stanovanjskih-kreditov" className="font-medium text-primary underline underline-offset-4">
            primerjavi stanovanjskih kreditov
          </Link>
          .
        </p>
      </Section>

      <Section
        title="Kako sta se meri gibali"
        description="Povprečne obrestne mere za nove stanovanjske kredite v Sloveniji, zadnjih 10 let."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Stat
            label="Fiksna za več kot 10 let"
            value={pct(lFix?.value)}
            hint={lFix ? `Novi krediti, ${period(lFix.period, true)}` : undefined}
          />
          <Stat
            label="Spremenljiva ali fiksna do 1 leta"
            value={pct(lVar?.value)}
            hint={lVar ? `Novi krediti, ${period(lVar.period, true)}` : undefined}
          />
        </div>
        <Card className="mt-5 lg:mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Fiksna, spremenljiva in Euribor</CardTitle>
            <CardDescription>Mesečna povprečja v odstotkih.</CardDescription>
          </CardHeader>
          <CardContent>
            <RateHistoryChart
              data={joinSeries({ fixedLong, variable, e6 })}
              lines={[
                { key: "fixedLong", label: "Fiksna nad 10 let", color: CHART.accent },
                { key: "variable", label: "Spremenljiva", color: CHART.amber },
                { key: "e6", label: "6M Euribor", color: CHART.grey, dashed: true },
              ]}
            />
          </CardContent>
        </Card>
        <p className="mt-4 text-sm text-muted-foreground">
          Vir: Evropska centralna banka, statistika obrestnih mer denarnih finančnih institucij. Podatki se
          osvežujejo samodejno.
        </p>
      </Section>

      <Prose>
        <h2>Kaj je fiksna obrestna mera</h2>
        <p>
          Pri fiksni obrestni meri je mera zapisana v pogodbi in se do konca odplačevanja ne spremeni. Obrok
          je vsak mesec enak, zato vnaprej veste, koliko boste plačali skupaj. Cena te gotovosti je, da
          obrok ostane enak tudi, če obrestne mere na trgu padejo.
        </p>
        <h2>Kaj je spremenljiva obrestna mera</h2>
        <p>
          Spremenljiva mera je vsota <Link href="/euribor">Euriborja</Link> in pribitka banke. Pribitek je
          določen v pogodbi in se ne spreminja, Euribor pa banka uskladi ob dogovorjenih datumih, pri
          6-mesečnem Euriborju praviloma dvakrat na leto. Ko Euribor zraste, se obrok poveča, ko pade, se
          zniža.
        </p>
        <h2>Kako se odločiti</h2>
        <ul>
          <li>
            <strong>Koliko prostora imate v proračunu.</strong> V izračunu zgoraj poglejte obrok pri
            Euriborju, višjem za dve ali tri odstotne točke. Če bi vas tak obrok spravil v težave, je
            fiksna mera varnejša izbira.
          </li>
          <li>
            <strong>Kako dolga je doba.</strong> Daljša ko je doba, več uskladitev Euriborja vas čaka in
            večji del obroka so obresti, zato sprememba mere obrok premakne bolj.
          </li>
          <li>
            <strong>Kaj banka sploh ponuja.</strong> Od {BANKS.length} bank v primerjavi jih {fixedLonger}{" "}
            objavlja fiksno mero tudi za dobe nad {YEARS} let
            {fixedShorter > 0 ? `, ${fixedShorter} pa je za ${YEARS} let ne objavlja` : ""}. Za daljše dobe
            je pogosto na voljo samo spremenljiva ali kombinirana mera.
          </li>
          <li>
            <strong>Kolikšna je razlika danes.</strong> Če je fiksna mera blizu spremenljive ali pod njo, je
            zavarovanje pred rastjo Euriborja poceni. Če je razlika velika, se splača izračunati, koliko
            bi moral Euribor zrasti, da bi se obroka izenačila.
          </li>
        </ul>
        <h2>Kombinirana obrestna mera</h2>
        <p>
          Nekatere banke ponujajo tudi kombinirano mero: prvih nekaj let je mera fiksna, nato se spremeni
          v spremenljivo. Pri taki ponudbi preverite, kolikšen bo pribitek v spremenljivem delu, saj je
          ta zapisan v pogodbi že ob sklenitvi.
        </p>
        <h2>Kaj preveriti v ponudbi banke</h2>
        <p>
          Primerjajte ponudbi za enak znesek in enako dobo ter poglejte EOM in skupni znesek vračila. V
          pogodbi preverite tudi stroške predčasnega odplačila in pogoje za poznejšo spremembo vrste
          obrestne mere. Koliko kredita lahko dobite, pokaže{" "}
          <Link href="/kreditna-sposobnost">izračun kreditne sposobnosti</Link>, obrok za poljubno mero in
          amortizacijski načrt pa <Link href="/izracun-kredita">izračun kredita</Link>.
        </p>
      </Prose>

      <Faq
        items={[
          {
            q: "Kaj je boljše, fiksna ali spremenljiva obrestna mera?",
            a: "Odvisno od tega, koliko nihanja obroka prenese vaš proračun. Fiksna mera da enak obrok do konca odplačevanja. Spremenljiva je lahko na začetku cenejša ali dražja, pozneje pa se spreminja z Euriborjem. V izračunu na tej strani vidite obrok pri obeh in pri višjem Euriborju.",
          },
          {
            q: "Kdaj se spremenljiva mera izenači s fiksno?",
            a: "Ko je Euribor enak razliki med fiksno mero in pribitkom banke. Primer: pri fiksni meri 3,50 % in pribitku 1,00 odstotne točke sta meri enaki pri Euriborju 2,50 %. Pod to ravnjo je cenejša spremenljiva, nad njo fiksna.",
          },
          {
            q: "Kako pogosto se pri spremenljivi meri spremeni obrok?",
            a: "Ob vsaki uskladitvi referenčne obrestne mere, ki je zapisana v pogodbi. Pri 6-mesečnem Euriborju je to praviloma vsakih šest mesecev, pri 3-mesečnem vsake tri mesece.",
          },
          {
            q: "Ali vse banke ponujajo fiksno mero za 30 let?",
            a: `Ne. Od ${BANKS.length} bank v primerjavi jih ${fixedLonger} objavlja fiksno mero za dobe nad ${YEARS} let. Druge jo ponujajo do 10 ali 20 let, za daljše dobe pa spremenljivo ali kombinirano mero.`,
          },
          {
            q: "Od kod so podatki?",
            a: `Mere bank so iz javno objavljenih cenikov in kalkulatorjev bank, preverjene ${checked}. Euribor in povprečne obrestne mere v Sloveniji so iz statistike Evropske centralne banke in se osvežujejo samodejno.`,
          },
        ]}
      />
    </>
  );
}
