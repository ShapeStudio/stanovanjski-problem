import type { Metadata } from "next";
import Link from "next/link";
import AffordabilityMap from "@/components/AffordabilityMap";
import { Faq, PageIntro, Prose } from "@/components/page-shell";
import data from "@/data/municipalities.json";
import { getSeries, latest } from "@/lib/ecb";

// Refresh the ECB statistics once a day.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Kje si lahko privoščim stanovanje? Zemljevid cen po občinah",
  description:
    "Vnesite prihodek in prihranke, zemljevid Slovenije pa pokaže, v katerih občinah si lahko privoščite stanovanje. Cene na m² so mediane dejanskih prodaj iz evidence GURS.",
  alternates: { canonical: "/kje-si-lahko-privoscim-stanovanje" },
};

export default async function Page() {
  const si = latest(await getSeries("siHousing", 3));
  const priced = data.items.filter((i) => i.price !== null);
  const sales = data.items.reduce((sum, i) => sum + i.sales, 0);
  const years = data.years.join(" in ");

  return (
    <>
      <PageIntro title="Kje si lahko privoščim stanovanje?" eyebrow="Zemljevid cen stanovanj po občinah">
        <p>
          Vnesite prihodek, prihranke in želeno velikost. Zemljevid pokaže, v katerih občinah vaš proračun
          zadošča, po cenah, ki so bile pri prodajah stanovanj dejansko dosežene.
        </p>
      </PageIntro>

      <AffordabilityMap defaultRate={si ? Math.round(si.value * 20) / 20 : undefined} />

      <Prose>
        <h2>Od kod so cene</h2>
        <p>
          Cena na kvadratni meter je mediana dejanskih prodaj stanovanj iz evidence trga nepremičnin, ki jo
          vodi Geodetska uprava Republike Slovenije (GURS). Upoštevanih je {sales.toLocaleString("sl-SI")}{" "}
          prodaj iz let {years}: prodaje na prostem trgu, pri katerih je bilo prodano eno celo dokončano
          stanovanje brez drugih nepremičnin v istem poslu. Cena je pogodbena cena, deljena z uporabno
          površino.
        </p>
        <p>
          Mediano prikažemo le za občine z vsaj {data.minSales} takimi prodajami; teh je {priced.length} od{" "}
          {data.items.length}. Ostale so na zemljevidu sive, ker je prodaj premalo za zanesljivo oceno. V
          občinah z malo prodajami lahko nekaj poslov mediano opazno premakne, zato je pri vsaki občini
          navedeno število prodaj.
        </p>
        <h2>Kako je izračunan proračun</h2>
        <p>
          Proračun je najvišji kredit po pravilih Banke Slovenije, ki mu prištejemo vaše prihranke. Enak
          izračun s podrobno razlago je na strani{" "}
          <Link href="/kreditna-sposobnost">izračun kreditne sposobnosti</Link>. Stroški nakupa, kot so davek
          na promet nepremičnin, notar in vpis v zemljiško knjigo, niso odšteti.
        </p>
        <h2>Kako brati zemljevid</h2>
        <p>
          Mediana pomeni, da je bila polovica stanovanj prodana ceneje in polovica dražje. Novogradnje in
          stanovanja v središčih mest so praviloma nad mediano, starejša in manj urejena pod njo. Zemljevid
          zato pokaže, kje se splača iskati, ne pa cene konkretnega stanovanja. Ko izberete kraj, ponudbe bank
          primerjajte v <Link href="/primerjava-stanovanjskih-kreditov">primerjavi stanovanjskih kreditov</Link>.
        </p>
        <p>
          Cene vseh občin v eni tabeli, s stranjo za vsako občino, so na seznamu{" "}
          <Link href="/cene-stanovanj">cene stanovanj po občinah</Link>.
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
            q: "Ali so to oglaševane ali dosežene cene?",
            a: "Dosežene. Cene so izračunane iz pogodbenih cen dejanskih prodaj stanovanj, ki jih v evidenci trga nepremičnin zbira Geodetska uprava Republike Slovenije, ne iz oglasov.",
          },
          {
            q: "Zakaj je moja občina siva?",
            a: `V občini je bilo v obdobju ${years} manj kot ${data.minSales} primerljivih prodaj stanovanj, zato mediana ne bi bila zanesljiva. V manjših občinah se pogosteje prodajajo hiše kot stanovanja.`,
          },
          {
            q: "Ali izračun upošteva stroške nakupa?",
            a: "Ne. Proračun je najvišji kredit in vaši prihranki. Davek na promet nepremičnin, notarske stroške, vpis v zemljiško knjigo in morebitno provizijo agencije morate odšteti sami.",
          },
        ]}
      />
    </>
  );
}
