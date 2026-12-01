import type { Metadata } from "next";
import Link from "next/link";
import LoanCalculator from "@/components/calculators/LoanCalculator";
import { Faq, PageIntro, Prose } from "@/components/page-shell";
import { getSeries, latest } from "@/lib/ecb";
import { pct, period } from "@/lib/format";

// Refresh the ECB statistics once a day.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Izračun kredita: informativni izračun obroka in EOM",
  description:
    "Informativni izračun stanovanjskega kredita: mesečni obrok, skupne obresti, EOM in amortizacijski načrt po letih. Brez prijave.",
  alternates: { canonical: "/izracun-kredita" },
};

export default async function Page() {
  const si = latest(await getSeries("siHousing", 3));
  return (
    <>
      <PageIntro eyebrow="Informativni izračun" title="Izračun kredita">
        <p>
          Informativni izračun stanovanjskega kredita: vnesite znesek, obrestno mero in dobo odplačevanja,
          kalkulator pa pokaže mesečni obrok, skupne obresti, EOM in amortizacijski načrt.
        </p>
      </PageIntro>

      <LoanCalculator defaultRate={si ? Math.round(si.value * 20) / 20 : undefined} />

      <Prose>
        <h2>Kako se izračuna obrok kredita</h2>
        <p>
          Večina stanovanjskih kreditov se odplačuje z enakimi mesečnimi obroki (anuitetami). Vsak obrok
          je sestavljen iz obresti in glavnice. Na začetku večji del obroka odpade na obresti, proti koncu
          pa skoraj ves obrok znižuje glavnico. Zato preostali dolg v prvih letih pada počasneje, kot
          bi pričakovali.
        </p>
        {si && (
          <p>
            Privzeta obrestna mera v kalkulatorju je zaokroženo povprečje za nove stanovanjske kredite v
            Sloveniji, ki je {period(si.period, true)} znašalo {pct(si.value)} (vir: Evropska centralna
            banka). Ponudbe posameznih bank najdete v{" "}
            <Link href="/primerjava-stanovanjskih-kreditov">primerjavi stanovanjskih kreditov</Link>.
          </p>
        )}
        <h2>Kaj je EOM</h2>
        <p>
          Efektivna obrestna mera (EOM) poleg obresti upošteva še stroške, ki jih morate plačati zaradi
          kredita, na primer stroške odobritve, zavarovanje in vodenje računa. Dva kredita z enako
          obrestno mero imata lahko različen EOM, zato ponudbe bank primerjajte po EOM in ne samo po
          obrestni meri.
        </p>
        <h2>Fiksna ali spremenljiva obrestna mera</h2>
        <p>
          Pri fiksni obrestni meri je obrok enak do konca odplačevanja. Pri spremenljivi je obrestna mera
          sestavljena iz referenčne mere <Link href="/euribor">Euribor</Link> in pribitka banke, zato se
          obrok spreminja skupaj z Euriborjem. Vrstica »če se obrestna mera dvigne za 1 odstotno točko« v
          kalkulatorju pokaže, kako občutljiv je vaš obrok.
        </p>
      </Prose>

      <Faq
        items={[
          {
            q: "Ali je izračun zavezujoč?",
            a: "Ne. Izračun je informativen. Zavezujočo ponudbo z natančnim obrokom in EOM pripravi banka na podlagi vaše vloge.",
          },
          {
            q: "Zakaj se EOM razlikuje od obrestne mere?",
            a: "EOM vključuje tudi stroške odobritve in redne stroške, povezane s kreditom, zato je praviloma višji od nominalne obrestne mere.",
          },
          {
            q: "Kako doba odplačevanja vpliva na kredit?",
            a: "Daljša doba zniža mesečni obrok, vendar poveča skupni znesek plačanih obresti. V kalkulatorju lahko dobo spreminjate in sproti primerjate oboje.",
          },
        ]}
      />
    </>
  );
}
