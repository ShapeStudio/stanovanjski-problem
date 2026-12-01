import type { Metadata } from "next";
import WealthCalculator from "@/components/calculators/WealthCalculator";
import { PageIntro, Prose } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Kalkulator varčevanja za polog",
  description:
    "Izračunajte, koliko prihrankov za polog pri nakupu stanovanja lahko zberete z rednim mesečnim varčevanjem ali vlaganjem.",
  alternates: { canonical: "/kalkulator-premozenja" },
};

export default function Page() {
  return (
    <>
      <PageIntro eyebrow="Varčevanje" title="Kalkulator varčevanja za polog">
        <p>
          Koliko lahko privarčujete do nakupa stanovanja? Vnesite trenutne prihranke, mesečni vložek in
          pričakovani donos.
        </p>
      </PageIntro>
      <WealthCalculator />
      <Prose>
        <h2>Kako deluje izračun</h2>
        <p>
          Kalkulator vsako leto obstoječemu znesku prišteje donos, zmanjšan za stroške sklada, in doda
          dvanajst mesečnih vložkov. Inflacije in davka na kapitalski dobiček ne upošteva.
        </p>
        <p>
          Večji polog pomeni manjši kredit, nižji obrok in pogosto tudi boljše pogoje pri banki. Koliko
          kredita lahko dobite, preverite v <a href="/kreditna-sposobnost">izračunu kreditne sposobnosti</a>.
        </p>
      </Prose>
    </>
  );
}
