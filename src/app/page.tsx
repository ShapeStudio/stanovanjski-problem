import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Calculator, Check, Coins, Landmark, Scale, MapPinned, PiggyBank, TrendingUp, Wallet } from "lucide-react";
import AffordabilityCalculator from "@/components/calculators/AffordabilityCalculator";
import { Section, Stat } from "@/components/page-shell";
import { ToolCard } from "@/components/tool-card";
import { Button } from "@/components/ui/button";
import { BANK_PAGES } from "@/lib/bank-pages";
import { getSeries, latest } from "@/lib/ecb";
import { pct, period } from "@/lib/format";

// Refresh the ECB statistics once a day.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: "Stanovanjski kredit: izračun, kreditna sposobnost in primerjava bank" },
  description:
    "Koliko stanovanjskega kredita lahko dobite, kolikšen bo obrok in katera banka ima najnižjo obrestno mero? Brezplačni kalkulatorji z javnimi podatki, brez prijave.",
  alternates: { canonical: "/" },
};

const TOOLS = [
  {
    href: "/kreditna-sposobnost",
    title: "Kreditna sposobnost",
    description: "Koliko kredita lahko dobite glede na plačo, obveznosti in polog.",
    icon: Wallet,
  },
  {
    href: "/kje-si-lahko-privoscim-stanovanje",
    title: "Zemljevid cen",
    description: "V katerih občinah vaš proračun zadošča za stanovanje želene velikosti.",
    icon: MapPinned,
  },
  {
    href: "/izracun-kredita",
    title: "Izračun kredita",
    description: "Mesečni obrok, skupne obresti, EOM in amortizacijski načrt.",
    icon: Calculator,
  },
  {
    href: "/primerjava-stanovanjskih-kreditov",
    title: "Primerjava bank",
    description: "Objavljene obrestne mere in stroški stanovanjskih kreditov po bankah.",
    icon: Landmark,
  },
  {
    href: "/euribor",
    title: "Euribor",
    description: "Vrednosti 3M, 6M in 12M Euriborja ter vpliv na vaš obrok.",
    icon: TrendingUp,
  },
  {
    href: "/kalkulator-premozenja",
    title: "Varčevanje za polog",
    description: "Koliko lahko privarčujete do nakupa z rednim mesečnim vložkom.",
    icon: PiggyBank,
  },
  {
    href: "/obrestne-mere-za-depozite",
    title: "Obrestne mere za depozite",
    description: "Objavljene obrestne mere za vezane depozite po bankah in dobi vezave.",
    icon: Coins,
  },
  {
    href: "/fiksna-ali-spremenljiva-obrestna-mera",
    title: "Fiksna ali spremenljiva",
    description: "Primerjava obroka pri fiksni in spremenljivi meri ter mere obeh po bankah.",
    icon: Scale,
  },
  {
    href: "/cene-stanovanj",
    title: "Cene stanovanj po občinah",
    description: "Mediana cene stanovanja na m² v vsaki občini, iz dejanskih prodaj.",
    icon: Building2,
  },
];

const TRUST = [
  { title: "Brez prijave", text: "Vsa orodja delujejo takoj, brez računa in brez e-naslova." },
  { title: "Podatkov ne shranjujemo", text: "Izračun poteka v vašem brskalniku. Vnesenih zneskov ne vidimo." },
  {
    title: "Javni viri",
    text: "Evropska centralna banka, Banka Slovenije in objavljeni pogoji na spletnih straneh bank.",
  },
];

export default async function Home() {
  const [si, ea, e6] = await Promise.all([
    getSeries("siHousing", 14),
    getSeries("eaHousing", 14),
    getSeries("euribor6m", 14),
  ]);
  const lSi = latest(si);
  const lEa = latest(ea);
  const lE6 = latest(e6);
  const diff = lSi && lEa && lSi.period === lEa.period ? lSi.value - lEa.value : null;

  return (
    <>
      <section className="rounded-[2rem] bg-secondary px-6 py-12 md:px-14 md:py-20">
        <div className="max-w-3xl">
          <div className="text-sm font-semibold uppercase tracking-wider text-primary">
            Stanovanjski kredit v Sloveniji
          </div>
          <h1 className="mt-4 text-[2.5rem] font-semibold leading-[1.05] md:text-7xl md:leading-[1.02]">
            Stanovanjski kredit, izračunan v minuti.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed">
            Preverite, koliko kredita lahko dobite, kolikšen bo obrok in kaj trenutno ponujajo banke.
            Brezplačno in brez prijave.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/kreditna-sposobnost">Izračunaj kreditno sposobnost</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/primerjava-stanovanjskih-kreditov">Primerjaj banke</Link>
            </Button>
          </div>
        </div>
      </section>

      <Section
        title="Trg stanovanjskih kreditov ta hip"
        description="Uradna statistika, ki se na strani osvežuje samodejno."
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat
            label="Povprečna obrestna mera, Slovenija"
            value={pct(lSi?.value)}
            hint={lSi ? `Novi stanovanjski krediti, ${period(lSi.period, true)}` : undefined}
          />
          <Stat
            label="Povprečna obrestna mera, evrsko območje"
            value={pct(lEa?.value)}
            hint={
              diff !== null
                ? `Slovenija je ${Math.abs(diff).toLocaleString("sl-SI", { maximumFractionDigits: 2 })} odst. točke ${diff <= 0 ? "nižje" : "višje"}`
                : lEa
                  ? period(lEa.period, true)
                  : undefined
            }
          />
          <Stat
            label="6-mesečni Euribor"
            value={pct(lE6?.value)}
            hint={lE6 ? `Mesečno povprečje, ${period(lE6.period, true)}` : undefined}
          />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Vir: Evropska centralna banka, statistika obrestnih mer.{" "}
          <Link href="/euribor" className="font-medium text-primary underline underline-offset-4">
            Gibanje Euriborja
          </Link>
        </p>
      </Section>

      <Section
        id="kreditna-sposobnost"
        title="Koliko stanovanja si lahko privoščite?"
        description="Vnesite prihodke in prihranke, izračun pa upošteva pravila Banke Slovenije za kreditiranje."
      >
        <AffordabilityCalculator defaultRate={lSi ? Math.round(lSi.value * 20) / 20 : undefined} />
      </Section>

      <Section title="Orodja za nakup stanovanja" description="Vsako orodje odgovori na eno vprašanje.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <ToolCard key={t.href} {...t} />
          ))}
        </div>
      </Section>

      <Section
        title="Stanovanjski kredit po bankah"
        description="Objavljene obrestne mere, stroški in pogoji posamezne banke na eni strani."
      >
        <ul className="flex flex-wrap gap-2.5">
          {BANK_PAGES.map((b) => (
            <li key={b.slug}>
              <Button asChild variant="outline">
                <Link href={`/stanovanjski-kredit/${b.slug}`}>{b.label}</Link>
              </Button>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="grid gap-8 rounded-[2rem] border p-6 md:grid-cols-3 md:gap-10 md:p-12">
          {TRUST.map((t) => (
            <div key={t.title}>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-foreground">
                <Check className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{t.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t.text}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
