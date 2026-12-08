import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Faq, PageIntro, Prose, Section, Stat } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BANKS, BANKS_CHECKED, band, type Band, type BankOffer, type FeeBand } from "@/data/banks";
import { BANK_PAGES } from "@/lib/bank-pages";
import { getSeries, latest } from "@/lib/ecb";
import { eur, pct, period, slDate } from "@/lib/format";
import { annuity } from "@/lib/loan";

// Refresh the Euribor value once a day.
export const revalidate = 86400;
export const dynamicParams = false;

/** Loan amount of the worked examples in the tables. */
const EXAMPLE = 100000;
/** Terms used to compare the bank with the others. */
const COMPARE_YEARS = [10, 20, 30];

export function generateStaticParams() {
  return BANK_PAGES.map((b) => ({ bank: b.slug }));
}

function find(slug: string) {
  const page = BANK_PAGES.find((b) => b.slug === slug);
  const bank = page && BANKS.find((b) => b.id === page.id);
  return page && bank ? { page, bank } : null;
}

/** "do 10 let", "nad 10 do 20 let". */
function termLabel(bands: { maxYears: number }[], i: number): string {
  const to = bands[i].maxYears;
  if (to >= 99) return i === 0 ? "vse dobe" : `nad ${bands[i - 1].maxYears} let`;
  return i === 0 ? `do ${to} let` : `nad ${bands[i - 1].maxYears} do ${to} let`;
}

function points(value: number): string {
  return value.toLocaleString("sl-SI", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
}

function isFree(fee: FeeBand[]): boolean {
  return fee.every((f) => f.pct === 0);
}

function feeLine(f: FeeBand): string {
  if (f.pct === 0) return "brez stroškov odobritve";
  const limits = [
    f.min != null ? `najmanj ${eur(f.min)}` : null,
    f.max != null ? `največ ${eur(f.max)}` : null,
  ].filter(Boolean);
  return `${pct(f.pct, 1)} zneska kredita${limits.length ? ` (${limits.join(", ")})` : ""}`;
}

function feeSentence(bank: BankOffer): string {
  if (!bank.fee) return "Stroškov odobritve banka v javnem ceniku za stanovanjski kredit ne objavlja.";
  if (isFree(bank.fee)) return "Po objavljenem ceniku banka stroškov odobritve ne zaračuna.";
  const parts = bank.fee.map((f, i) => (bank.fee!.length === 1 ? feeLine(f) : `${termLabel(bank.fee!, i)}: ${feeLine(f)}`));
  const variable =
    bank.feeVariable && isFree(bank.feeVariable) ? " Pri spremenljivi obrestni meri stroškov odobritve ni." : "";
  return `Stroški odobritve po ceniku banke: ${parts.join("; ")}.${variable}`;
}

function range(bands: Band[], decimals = 2): string {
  const first = bands[0].value;
  const last = bands[bands.length - 1].value;
  const fmt = (v: number) => (decimals === 0 ? points(v) : pct(v, decimals));
  return first === last ? fmt(first) : `${fmt(first)} do ${fmt(last)}`;
}

export async function generateMetadata({ params }: { params: Promise<{ bank: string }> }): Promise<Metadata> {
  const hit = find((await params).bank);
  if (!hit) return {};
  const { page, bank } = hit;
  return {
    title: `${page.label} stanovanjski kredit: obrestne mere in stroški`,
    description: `Obrestne mere za stanovanjski kredit ${page.at}: fiksna od ${pct(bank.fixed[0].value)}, spremenljiva ${bank.variableRef} Euribor + ${points(bank.margin[0].value)} odst. točke. Stroški, pogoji in obrok, preverjeno ${slDate(BANKS_CHECKED)}.`,
    alternates: { canonical: `/stanovanjski-kredit/${page.slug}` },
  };
}

export default async function Page({ params }: { params: Promise<{ bank: string }> }) {
  const hit = find((await params).bank);
  if (!hit) notFound();
  const { page, bank } = hit;

  const [e6, e3] = await Promise.all([getSeries("euribor6m", 3), getSeries("euribor3m", 3)]);
  const euribor = { "6M": latest(e6), "3M": latest(e3) };
  const ref = euribor[bank.variableRef];
  const refValue = ref?.value ?? null;
  const checked = slDate(BANKS_CHECKED);
  const maxFixedYears = bank.fixed[bank.fixed.length - 1].maxYears;

  /** Variable rate today for any bank: its reference Euribor plus its margin. */
  const variableToday = (b: BankOffer, years: number) => {
    const m = band(b.margin, years);
    const e = euribor[b.variableRef]?.value;
    return m == null || e == null ? null : e + m;
  };

  const compare = COMPARE_YEARS.flatMap((years) => {
    const rows = [
      { label: `Fiksna, ${years} let`, own: band(bank.fixed, years), all: BANKS.map((b) => band(b.fixed, years)) },
      {
        label: `Spremenljiva, ${years} let`,
        own: variableToday(bank, years),
        all: BANKS.map((b) => variableToday(b, years)),
      },
    ];
    return rows
      .map((r) => {
        const values = r.all.filter((v): v is number => v != null);
        return { ...r, count: values.length, min: Math.min(...values), max: Math.max(...values) };
      })
      .filter((r) => r.count > 0);
  });

  const others = BANK_PAGES.filter((b) => b.id !== bank.id);

  return (
    <>
      <PageIntro title={`${page.label}: obrestne mere za stanovanjski kredit`} eyebrow="Stanovanjski kredit po bankah">
        <p>
          Kaj {bank.name} objavlja za stanovanjski kredit, zavarovan s hipoteko: fiksna in spremenljiva
          obrestna mera po dobah, stroški in pogoji. Podatki so iz cenika oziroma kalkulatorja banke,
          preverjeni {checked}.
        </p>
      </PageIntro>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Fiksna obrestna mera od"
          value={pct(bank.fixed[0].value)}
          hint={`Za dobo do ${bank.fixed[0].maxYears} let`}
        />
        <Stat
          label="Spremenljiva obrestna mera od"
          value={pct(refValue == null ? null : refValue + bank.margin[0].value)}
          hint={`${bank.variableRef} Euribor + ${points(bank.margin[0].value)} odst. točke`}
        />
        <Stat
          label="Stroški odobritve"
          value={!bank.fee ? "–" : isFree(bank.fee) ? eur(0) : pct(bank.fee[0].pct, 1)}
          hint={
            !bank.fee
              ? "Banka jih v ceniku ne objavlja"
              : isFree(bank.fee)
                ? "Po objavljenem ceniku"
                : bank.fee.length === 1
                  ? "Od zneska kredita"
                  : `Od zneska kredita, ${termLabel(bank.fee, 0)}`
          }
        />
        <Stat
          label="EOM v primeru banke"
          value={pct(bank.eom)}
          hint={bank.eom == null ? "Banka primera ne objavlja" : bank.eomExample}
        />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link href="/primerjava-stanovanjskih-kreditov">Primerjaj z drugimi bankami</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/izracun-kredita">Izračunaj obrok</Link>
        </Button>
      </div>

      <Section
        title="Obrestne mere po dobi odplačevanja"
        description={`Najnižje objavljene mere. Obrok je izračunan za kredit ${eur(EXAMPLE)} in najdaljšo dobo v vrstici.`}
      >
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Fiksna obrestna mera</CardTitle>
              <CardDescription>
                Obrok ostane enak do konca odplačevanja. Banka jo objavlja za dobo do {maxFixedYears} let.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 sm:px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doba</TableHead>
                    <TableHead className="text-right">Obr. mera</TableHead>
                    <TableHead className="text-right">Obrok</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bank.fixed.map((b, i) => (
                    <TableRow key={b.maxYears}>
                      <TableCell>{termLabel(bank.fixed, i)}</TableCell>
                      <TableCell className="text-right tabular-nums">{pct(b.value)}</TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {eur(annuity(EXAMPLE, b.value, b.maxYears), 2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Spremenljiva obrestna mera</CardTitle>
              <CardDescription>
                {bank.variableRef === "6M" ? "6-mesečni" : "3-mesečni"} Euribor in pribitek banke.
                {ref && ` Euribor: ${pct(ref.value)} (povprečje, ${period(ref.period, true)}).`}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 sm:px-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doba</TableHead>
                    <TableHead className="text-right">Pribitek</TableHead>
                    <TableHead className="text-right">Mera danes</TableHead>
                    <TableHead className="hidden text-right sm:table-cell">Obrok</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bank.margin.map((b, i) => {
                    const rate = refValue == null ? null : refValue + b.value;
                    return (
                      <TableRow key={b.maxYears}>
                        <TableCell>{termLabel(bank.margin, i)}</TableCell>
                        <TableCell className="text-right tabular-nums">{points(b.value)}</TableCell>
                        <TableCell className="text-right tabular-nums">{pct(rate)}</TableCell>
                        <TableCell className="hidden text-right font-medium tabular-nums sm:table-cell">
                          {eur(rate == null ? null : annuity(EXAMPLE, rate, b.maxYears), 2)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Pribitek je v odstotnih točkah. Obrok pri spremenljivi meri velja za današnji Euribor in se
          pozneje spreminja skupaj z njim. Obroki so informativni izračun brez stroškov odobritve,
          vodenja in zavarovanja.
        </p>
      </Section>

      <Section
        title="Primerjava z drugimi bankami"
        description={`Kam se ${page.label} uvršča med ${BANKS.length} bankami in hranilnicami, ki jih spremljamo.`}
      >
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-2.5 sm:px-4">Mera</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Ta banka</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Najnižja</TableHead>
                  <TableHead className="px-2.5 text-right sm:px-4">Najvišja</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {compare.map((r) => (
                  <TableRow key={r.label}>
                    <TableCell className="px-2.5 sm:px-4">{r.label}</TableCell>
                    <TableCell className="px-2.5 text-right font-medium tabular-nums sm:px-4">
                      {r.own == null ? <span className="font-normal text-muted-foreground">ni objave</span> : pct(r.own)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-2.5 text-right tabular-nums sm:px-4">{pct(r.min)}</TableCell>
                    <TableCell className="whitespace-nowrap px-2.5 text-right tabular-nums sm:px-4">{pct(r.max)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Najnižja in najvišja mera sta med bankami, ki za to dobo mero objavljajo. Spremenljiva mera je
          današnji Euribor posamezne banke (3- ali 6-mesečni) s pribitkom. Obrok za svoj znesek in dobo
          pri vseh bankah najdete v{" "}
          <Link href="/primerjava-stanovanjskih-kreditov" className="font-medium text-primary underline underline-offset-4">
            primerjavi stanovanjskih kreditov
          </Link>
          .
        </p>
      </Section>

      <Prose>
        <h2>Pogoji za objavljene obrestne mere</h2>
        <p>{bank.conditions}</p>
        <p>
          Objavljene mere so najnižje, ki jih banka navaja za kredit, zavarovan s hipoteko. Za stranke, ki
          pogojev ne izpolnjujejo, so mere praviloma višje. Najdaljša doba odplačevanja je {bank.maxYears}{" "}
          let.
        </p>

        <h2>Stroški kredita</h2>
        <p>{feeSentence(bank)}</p>
        <p>
          {bank.monthlyFee == null
            ? "Mesečnega stroška vodenja kredita banka v ceniku ne objavlja."
            : bank.monthlyFee === 0
              ? "Mesečnega stroška vodenja kredita po objavljenem ceniku ni."
              : `Vodenje kredita stane ${eur(bank.monthlyFee, 2)} na mesec.`}{" "}
          K skupni ceni sodijo še stroški, ki jih ceniki ne zajemajo enotno: cenitev nepremičnine, notarski
          zapis in vpis hipoteke, zavarovanje nepremičnine ter vodenje računa pri banki. Vse skupaj izraža
          EOM v ponudbi, ki jo pripravi banka.
        </p>

        <h2>Koliko kredita lahko dobite</h2>
        <p>
          Za vse banke veljajo enaka pravila Banke Slovenije: obroki vseh vaših kreditov skupaj smejo
          znašati največ polovico neto prihodka, po plačilu pa vam mora ostati predpisani najnižji znesek.
          Najvišji kredit za svojo plačo preverite v{" "}
          <Link href="/kreditna-sposobnost">izračunu kreditne sposobnosti</Link>, obrok in amortizacijski
          načrt za poljubno obrestno mero pa v <Link href="/izracun-kredita">izračunu kredita</Link>.
        </p>

        <h2>Vir podatkov</h2>
        <p>
          Mere so prebrane {checked} iz javne objave banke:{" "}
          <a href={bank.source} target="_blank" rel="noopener nofollow">
            {bank.source.endsWith(".pdf") ? "cenik obrestnih mer (PDF)" : "spletna stran banke"}
          </a>
          {bank.sourceDate && `, velja od ${bank.sourceDate}`}. Opis kredita je na{" "}
          <a href={bank.url} target="_blank" rel="noopener nofollow">
            strani banke o stanovanjskem kreditu
          </a>
          . Stran ni povezana z banko in ni njena ponudba.
        </p>
      </Prose>

      <Section title="Stanovanjski kredit pri drugih bankah">
        <ul className="flex flex-wrap gap-2.5">
          {others.map((b) => (
            <li key={b.slug}>
              <Button asChild variant="outline">
                <Link href={`/stanovanjski-kredit/${b.slug}`}>{b.label}</Link>
              </Button>
            </li>
          ))}
        </ul>
      </Section>

      <Faq
        items={[
          {
            q: `Kakšna je obrestna mera za stanovanjski kredit ${page.at}?`,
            a: `Po javni objavi banke, preverjeni ${checked}, je fiksna obrestna mera ${range(bank.fixed)}${bank.fixed.length > 1 ? ", odvisno od dobe odplačevanja" : ""}. Spremenljiva mera je ${bank.variableRef} Euribor s pribitkom ${range(bank.margin, 0)} odstotne točke.`,
          },
          {
            q: `Do koliko let je ${page.at} na voljo fiksna obrestna mera?`,
            a: `Banka fiksno mero objavlja za dobo do ${maxFixedYears} let. Najdaljša doba odplačevanja stanovanjskega kredita je ${bank.maxYears} let.`,
          },
          {
            q: `Kakšni so stroški odobritve stanovanjskega kredita ${page.at}?`,
            a: feeSentence(bank),
          },
          {
            q: "Ali so prikazane mere zavezujoče?",
            a: "Ne. Gre za javno objavljene mere za stranke, ki izpolnjujejo navedene pogoje. Zavezujočo ponudbo z EOM pripravi banka na podlagi vaše vloge.",
          },
        ]}
      />
    </>
  );
}
