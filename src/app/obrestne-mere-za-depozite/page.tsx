import type { Metadata } from "next";
import Link from "next/link";
import DepositComparison from "@/components/DepositComparison";
import { Faq, PageIntro, Prose, Section } from "@/components/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DEPOSITS, DEPOSITS_CHECKED, DEPOSIT_TERMS, depositRate } from "@/data/deposits";
import { eur, pct, slDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Najboljše obrestne mere za depozite: primerjava bank",
  description:
    "Primerjava objavljenih obrestnih mer za vezane depozite pri slovenskih bankah in hranilnicah, od 3 do 36 mesecev. Vnesite znesek in dobo vezave ter preverite, koliko obresti dobite.",
  alternates: { canonical: "/obrestne-mere-za-depozite" },
};

/** Highest published rate for a term, with the banks that offer it. */
function best(days: number) {
  const rated = DEPOSITS.map((o) => ({ name: o.name, rate: depositRate(o, days) })).filter(
    (r): r is { name: string; rate: number } => r.rate != null,
  );
  if (!rated.length) return null;
  const rate = Math.max(...rated.map((r) => r.rate));
  return { rate, names: rated.filter((r) => r.rate === rate).map((r) => r.name) };
}

export default function Page() {
  const checked = slDate(DEPOSITS_CHECKED);
  const tops = DEPOSIT_TERMS.map((t) => ({ term: t, top: best(t.days) }));
  const year = tops.find((t) => t.term.months === 12)?.top ?? null;
  const overYear = tops.find((t) => t.term.months === 13)?.top ?? null;

  return (
    <>
      <PageIntro title="Obrestne mere za depozite" eyebrow="Primerjava vezanih depozitov">
        <p>
          Objavljene obrestne mere za vezane depozite v evrih pri {DEPOSITS.length} bankah in hranilnicah v
          Sloveniji, preračunane v obresti za vaš znesek in dobo vezave. Podatki so iz sklepov o obrestnih
          merah in cenikov bank, preverjeni {checked}.
        </p>
      </PageIntro>

      <DepositComparison offers={DEPOSITS} />

      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Prikazane so redne obrestne mere za fizične osebe. Kjer banka objavlja posebno mero za sklenitev v
        spletni ali mobilni banki, je prikazana ta, kar je navedeno pri banki. Akcijske ponudbe, ki veljajo
        le za nove stranke, ob prenosu plače ali skupaj z naložbo v sklade, niso upoštevane. Obresti so
        izračunane z navadnim obračunom za celotno dobo vezave in pred davkom.
      </p>

      <Section
        title="Obrestne mere po dobi vezave"
        description={`Letna nominalna obrestna mera za vezan depozit v evrih, kot jo objavlja banka. Preverjeno ${checked}.`}
      >
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Banka</TableHead>
                  {DEPOSIT_TERMS.map((t) => (
                    <TableHead key={t.days} className="whitespace-nowrap text-right">
                      {t.short}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEPOSITS.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">{o.name}</TableCell>
                    {DEPOSIT_TERMS.map((t) => {
                      const rate = depositRate(o, t.days);
                      const top = tops.find((x) => x.term.days === t.days)?.top;
                      return (
                        <TableCell
                          key={t.days}
                          className={`whitespace-nowrap text-right tabular-nums ${rate != null && top?.rate === rate ? "font-semibold text-primary" : ""}`}
                        >
                          {rate == null ? "–" : pct(rate)}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <p className="mt-4 text-sm text-muted-foreground">
          Najvišja mera v stolpcu je poudarjena. Črtica pomeni, da banka za to dobo mere ne objavlja.
        </p>
      </Section>

      <Section title="Viri po bankah" description={`Vse mere so iz javnih objav bank, prebrane ${checked}.`}>
        <Card>
          <CardContent className="px-0 pt-2 sm:px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Banka</TableHead>
                  <TableHead className="text-right">Najnižji znesek</TableHead>
                  <TableHead>Vir</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {DEPOSITS.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-medium">
                      {o.name}
                      {o.note && <div className="mt-0.5 max-w-xs text-xs font-normal text-muted-foreground">{o.note}</div>}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right tabular-nums">
                      {o.minAmount == null ? "ni objavljen" : eur(o.minAmount)}
                    </TableCell>
                    <TableCell>
                      <a href={o.source} target="_blank" rel="noopener nofollow" className="text-primary underline underline-offset-4">
                        {o.source.endsWith(".pdf") ? "Sklep (PDF)" : "Objava banke"}
                      </a>
                      {o.sourceDate && <span className="text-muted-foreground">, velja od {o.sourceDate}</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Section>

      <Prose>
        <h2>Kako primerjati depozite</h2>
        <p>
          Vezan depozit je varčevanje, pri katerem banki denar zaupate za dogovorjeno dobo, ta pa vam za to
          plača vnaprej znano obrestno mero. Pri primerjavi sta odločilni doba vezave in obrestna mera za
          točno to dobo, saj banke mere objavljajo po razredih: do 90 dni, do 180 dni, do enega leta, nad
          eno leto in tako naprej.
        </p>
        <h2>Zakaj 13 mesecev in ne 12</h2>
        <p>
          Večina bank višjo mero ponudi šele za vezavo, daljšo od enega leta. Depozit za natanko 12 mesecev
          zato pogosto sodi še v nižji razred, depozit za 13 mesecev ali za eno leto in en dan pa že v
          višjega.
          {year && overYear && (
            <>
              {" "}
              Med bankami v primerjavi je najvišja objavljena mera za 12 mesecev {pct(year.rate)}, za 13
              mesecev pa {pct(overYear.rate)}.
            </>
          )}
        </p>
        <h2>Na kaj še paziti</h2>
        <ul>
          <li>
            <strong>Predčasna prekinitev.</strong> Vezave praviloma ni mogoče prekiniti brez posledic; banka
            ob predčasnem dvigu obresti zniža ali jih ne izplača. Pogoje preverite pred sklenitvijo.
          </li>
          <li>
            <strong>Pogoji za objavljeno mero.</strong> Nekatere banke redno mero vežejo na odprt račun pri
            njih, za sklenitev v spletni ali mobilni banki pa ponudijo višjo mero.
          </li>
          <li>
            <strong>Davek.</strong> Izračun je pred davkom. Kako so obresti obdavčene, preverite pri
            Finančni upravi.
          </li>
          <li>
            <strong>Jamstvo za vloge.</strong> Pred sklenitvijo preverite, v kateri sistem jamstva za vloge
            je vključena banka.
          </li>
        </ul>
        <h2>Depozit kot varčevanje za polog</h2>
        <p>
          Če denar varčujete za nakup stanovanja in ga do nakupa ne potrebujete, je depozit način, da med
          čakanjem prinese nekaj obresti. Koliko lahko privarčujete z rednim mesečnim vložkom, pokaže{" "}
          <Link href="/kalkulator-premozenja">kalkulator varčevanja</Link>, koliko kredita lahko dobite, pa{" "}
          <Link href="/kreditna-sposobnost">izračun kreditne sposobnosti</Link>. Obrestne mere za kredite so
          v <Link href="/primerjava-stanovanjskih-kreditov">primerjavi stanovanjskih kreditov</Link>.
        </p>
      </Prose>

      <Faq
        items={[
          {
            q: "Katera banka ima najboljše obrestne mere za depozite?",
            a: overYear
              ? `Odvisno od dobe vezave. Med ${DEPOSITS.length} bankami in hranilnicami v primerjavi je bila ${checked} najvišja objavljena redna mera za vezavo 13 mesecev ${pct(overYear.rate)} (${overYear.names.join(", ")}). Za druge dobe izberite dobo v primerjavi, tabela pa banke razvrsti od najvišje mere navzdol.`
              : "Odvisno od dobe vezave. Izberite dobo v primerjavi, tabela pa banke razvrsti od najvišje mere navzdol.",
          },
          {
            q: "Ali so v primerjavi akcijske obrestne mere?",
            a: "Ne. Prikazane so redne obrestne mere iz sklepov o obrestnih merah in cenikov bank. Akcijske mere, ki veljajo za nove stranke, ob prenosu plače ali skupaj z naložbo v sklade, so lahko višje, vendar imajo dodatne pogoje.",
          },
          {
            q: "Kako pogosto so podatki osveženi?",
            a: `Mere so bile nazadnje preverjene ${checked} v javno objavljenih sklepih in cenikih bank. Pri vsaki banki je naveden vir in datum, od katerega objava velja.`,
          },
          {
            q: "Ali so prikazane obresti po davku?",
            a: "Ne. Obresti so izračunane pred davkom, z navadnim obračunom obresti za celotno dobo vezave.",
          },
        ]}
      />
    </>
  );
}
