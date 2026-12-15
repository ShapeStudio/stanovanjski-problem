import type { Metadata } from "next";
import Link from "next/link";
import AffordabilityCalculator from "@/components/calculators/AffordabilityCalculator";
import { Faq, PageIntro, Prose } from "@/components/page-shell";
import { MIN_REMAINING, RULES, minRemainingNext } from "@/data/rules";
import { getSeries, latest } from "@/lib/ecb";
import { eur, slDate } from "@/lib/format";

// Refresh the ECB statistics once a day.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Izračun kreditne sposobnosti: koliko kredita lahko dobim",
  description:
    "Izračun kreditne sposobnosti po pravilih Banke Slovenije: najvišji obrok, najvišji stanovanjski kredit in vrednost nepremičnine, ki si jo lahko privoščite.",
  alternates: { canonical: "/kreditna-sposobnost" },
};

export default async function Page() {
  const si = latest(await getSeries("siHousing", 3));
  // Banka Slovenije changes the minimum remaining amount on set dates; say which one applies now.
  const next = minRemainingNext();
  const current = MIN_REMAINING.filter((s) => s.value === RULES.minRemaining).pop()!;
  const before = MIN_REMAINING[MIN_REMAINING.indexOf(current) - 1];
  const remainingNote = next
    ? `Od ${slDate(next.from)} bo ta znesek ${eur(next.value)}.`
    : before
      ? `Znesek velja od ${slDate(current.from)}, pred tem je bil ${eur(before.value)}.`
      : "";
  return (
    <>
      <PageIntro title="Izračun kreditne sposobnosti" eyebrow="Koliko kredita lahko dobim">
        <p>
          Vnesite prihodke, obstoječe obveznosti in prihranke. Kalkulator po pravilih Banke Slovenije
          izračuna najvišji obrok, najvišji kredit in vrednost nepremičnine, ki si jo lahko privoščite.
        </p>
      </PageIntro>

      <AffordabilityCalculator defaultRate={si ? Math.round(si.value * 20) / 20 : undefined} />

      <Prose>
        <h2>Kako banke računajo kreditno sposobnost</h2>
        <p>
          Banke v Sloveniji morajo pri odobravanju kreditov prebivalstvu upoštevati makrobonitetne omejitve
          Banke Slovenije, ki veljajo od 1. julija 2023. Kalkulator upošteva dve:
        </p>
        <ul>
          <li>
            <strong>Razmerje med obroki in prihodkom (DSTI).</strong> Vsi vaši mesečni obroki skupaj, torej
            obstoječi in novi, smejo znašati največ 50 % neto prihodka.
          </li>
          <li>
            <strong>Znesek, ki vam mora ostati.</strong> Po plačilu vseh obrokov vam mora ostati najmanj{" "}
            {eur(RULES.minRemaining)} na mesec. {remainingNote} Če preživljate družinske člane, banka ta
            znesek zanje poveča, zato je lahko vaša dejanska kreditna sposobnost nižja od izračunane.
          </li>
        </ul>
        <p>
          Poleg tega Banka Slovenije bankam priporoča, naj kredit za nepremičnino, v kateri boste živeli,
          ne preseže 80 % njene vrednosti. Preostanek je vaš polog. Priporočilo ni zavezujoče, banke pa ga
          večinoma upoštevajo.
        </p>
        <p>
          Vir:{" "}
          <a href={RULES.sourceUrl} target="_blank" rel="noopener">
            Banka Slovenije, makrobonitetne omejitve kreditiranja prebivalstva
          </a>
          .
        </p>
        <h2>Kaj se šteje v prihodek</h2>
        <p>
          Banke praviloma upoštevajo povprečje vaših rednih neto prejemkov zadnjih mesecev: plačo,
          pokojnino in druge redne prihodke. Povračila stroškov za prevoz in prehrano se praviloma ne
          štejejo. Posamezna banka ima lahko strožja lastna merila, na primer glede vrste zaposlitve.
        </p>
        <h2>Kako povečati kreditno sposobnost</h2>
        <ul>
          <li>Kredit vzemite skupaj s partnerjem, saj se prihodki seštejejo.</li>
          <li>Pred vlogo odplačajte manjše kredite in zaprite limite, ki jih ne potrebujete.</li>
          <li>Izberite daljšo dobo odplačevanja: obrok je nižji, skupne obresti pa višje.</li>
          <li>
            Povečajte polog. Koliko lahko privarčujete, pokaže{" "}
            <Link href="/kalkulator-premozenja">kalkulator varčevanja</Link>.
          </li>
        </ul>
      </Prose>

      <Faq
        items={[
          {
            q: "Koliko kredita lahko dobim na svojo plačo?",
            a: `Vsi vaši obroki skupaj smejo znašati največ 50 % neto prihodka, po plačilu pa vam mora ostati najmanj ${eur(RULES.minRemaining)} na mesec. ${remainingNote} Kalkulator iz najvišjega dovoljenega obroka, obrestne mere in dobe izračuna najvišji znesek kredita.`,
          },
          {
            q: "Ali je izračun enak izračunu banke?",
            a: "Ne nujno. Izračun je informativen in upošteva splošna pravila Banke Slovenije. Banka pri odločitvi upošteva še vzdrževane družinske člane, vrsto zaposlitve, kreditno zgodovino v sistemu SISBON in svoja interna merila.",
          },
          {
            q: "Koliko pologa potrebujem?",
            a: "Banka Slovenije priporoča, da kredit ne preseže 80 % vrednosti nepremičnine, zato računajte na približno 20 % lastnih sredstev in dodatno na stroške nakupa, kot so davek, notar in vpis v zemljiško knjigo.",
          },
        ]}
      />
    </>
  );
}
