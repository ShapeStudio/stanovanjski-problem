import type { Metadata } from "next";
import Link from "next/link";
import EuriborImpact from "@/components/calculators/EuriborImpact";
import RateHistoryChart from "@/components/charts/RateHistoryChart";
import { Faq, PageIntro, Prose, Section, Stat } from "@/components/page-shell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getSeries, joinSeries, latest } from "@/lib/ecb";
import { CHART } from "@/lib/chart";
import { pct, period } from "@/lib/format";

// Refresh the ECB statistics once a day.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Euribor danes: 3M, 6M in 12M Euribor z grafom gibanja",
  description:
    "Vrednosti 3-mesečnega, 6-mesečnega in 12-mesečnega Euriborja po mesecih, graf gibanja zadnjih let in izračun, kako Euribor vpliva na obrok kredita.",
  alternates: { canonical: "/euribor" },
};

export default async function Page() {
  const [e3, e6, e12] = await Promise.all([
    getSeries("euribor3m", 120),
    getSeries("euribor6m", 120),
    getSeries("euribor12m", 120),
  ]);
  const l3 = latest(e3);
  const l6 = latest(e6);
  const l12 = latest(e12);
  const chart = joinSeries({ e3, e6, e12 });
  const yearAgo = (s: typeof e6) => (s.length > 12 ? s[s.length - 13] : null);
  const change = (s: typeof e6) => {
    const now = latest(s);
    const then = yearAgo(s);
    if (!now || !then) return undefined;
    const d = now.value - then.value;
    return `${d >= 0 ? "+" : "−"}${Math.abs(d).toLocaleString("sl-SI", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} odst. točke v enem letu`;
  };
  const recent = chart.slice(-12).reverse();

  return (
    <>
      <PageIntro eyebrow="Referenčna obrestna mera" title="Euribor: 3M, 6M in 12M">
        <p>
          Euribor je referenčna obrestna mera, na katero je vezana večina kreditov s spremenljivo obrestno
          mero v Sloveniji. Spodaj so mesečna povprečja, graf gibanja in izračun vpliva na vaš obrok.
        </p>
      </PageIntro>

      {l6 && (
        <p className="mb-3 text-sm text-muted-foreground">
          Mesečno povprečje za {period(l6.period, true)}. Vir: Evropska centralna banka.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="3-mesečni Euribor" value={pct(l3?.value)} hint={change(e3)} />
        <Stat label="6-mesečni Euribor" value={pct(l6?.value)} hint={change(e6)} />
        <Stat label="12-mesečni Euribor" value={pct(l12?.value)} hint={change(e12)} />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Gibanje Euriborja v zadnjih 10 letih</CardTitle>
          <CardDescription>Mesečna povprečja v odstotkih.</CardDescription>
        </CardHeader>
        <CardContent>
          <RateHistoryChart
            data={chart}
            lines={[
              { key: "e3", label: "3M", color: CHART.grey },
              { key: "e6", label: "6M", color: CHART.accent },
              { key: "e12", label: "12M", color: CHART.amber },
            ]}
          />
        </CardContent>
      </Card>

      <Section title="Kako Euribor vpliva na obrok kredita">
        {l6 && <EuriborImpact euribor={Math.round(l6.value * 100) / 100} />}
      </Section>

      <Card className="mt-5 lg:mt-6">
        <CardHeader>
          <CardTitle className="text-lg">Euribor po mesecih</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Mesec</TableHead>
                <TableHead className="text-right">3M</TableHead>
                <TableHead className="text-right">6M</TableHead>
                <TableHead className="text-right">12M</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((row) => (
                <TableRow key={row.period as string}>
                  <TableCell>{period(row.period as string, true)}</TableCell>
                  <TableCell className="text-right tabular-nums">{pct(row.e3 as number)}</TableCell>
                  <TableCell className="text-right tabular-nums">{pct(row.e6 as number)}</TableCell>
                  <TableCell className="text-right tabular-nums">{pct(row.e12 as number)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Prose>
        <h2>Kaj je Euribor</h2>
        <p>
          Euribor (Euro Interbank Offered Rate) je obrestna mera, po kateri si banke v evrskem območju
          med seboj posojajo denar. Objavlja se vsak delovni dan za različne ročnosti. Pri kreditih se
          najpogosteje uporabljata 6-mesečni in 3-mesečni Euribor.
        </p>
        <h2>Kako banka uporabi Euribor</h2>
        <p>
          Spremenljiva obrestna mera kredita je vsota Euriborja in pribitka banke. Pribitek je določen v
          pogodbi in se ne spreminja, Euribor pa banka uskladi ob dogovorjenih datumih, pri 6-mesečnem
          Euriborju praviloma dvakrat na leto. Ko Euribor zraste, se obrok poveča, ko pade, se zniža.
        </p>
        <p>
          Na tej strani so prikazana mesečna povprečja, zato se lahko dnevna vrednost, ki jo ob uskladitvi
          uporabi vaša banka, nekoliko razlikuje. Če želite obrok, ki se ne spreminja, primerjajte ponudbe
          s fiksno obrestno mero v{" "}
          <Link href="/primerjava-stanovanjskih-kreditov">primerjavi stanovanjskih kreditov</Link>. Kdaj se splača
          katera, pokaže primerjava{" "}
          <Link href="/fiksna-ali-spremenljiva-obrestna-mera">fiksne in spremenljive obrestne mere</Link>.
        </p>
      </Prose>

      <Faq
        items={[
          {
            q: "Kateri Euribor velja za moj kredit?",
            a: "Ročnost Euriborja je zapisana v kreditni pogodbi. Pri stanovanjskih kreditih v Sloveniji je najpogostejši 6-mesečni Euribor.",
          },
          {
            q: "Kaj se zgodi, če je Euribor negativen?",
            a: "To določa kreditna pogodba. Veliko pogodb določa, da se pri negativnem Euriborju za izračun uporabi vrednost nič, zato obrestna mera ne pade pod pribitek banke.",
          },
          {
            q: "Kako pogosto se spremeni moj obrok?",
            a: "Ob vsaki uskladitvi referenčne obrestne mere. Pri 6-mesečnem Euriborju je to praviloma vsakih šest mesecev, pri 3-mesečnem vsake tri mesece.",
          },
        ]}
      />
    </>
  );
}
