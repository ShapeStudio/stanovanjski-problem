import Link from "next/link";
import { Logo } from "@/components/logo";
import { BANK_PAGES } from "@/lib/bank-pages";
import { MORE, NAV } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-foreground text-background md:mt-28">
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm space-y-3">
            <Logo inverted />
            <p className="text-sm leading-relaxed text-background/65">
              Brezplačni kalkulatorji in primerjave za nakup stanovanja v Sloveniji. Brez prijave,
              vnesenih podatkov ne shranjujemo.
            </p>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-background/50">Orodja</div>
            <ul className="mt-3 space-y-1 text-sm">
              {[...NAV, ...MORE].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-flex h-9 items-center text-background/85 hover:text-background hover:underline">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-background/50">Krediti po bankah</div>
            <ul className="mt-3 space-y-1 text-sm">
              {BANK_PAGES.map((b) => (
                <li key={b.slug}>
                  <Link href={`/stanovanjski-kredit/${b.slug}`} className="inline-flex h-9 items-center text-background/85 hover:text-background hover:underline">
                    {b.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-background/50">Povezave</div>
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <a href="https://obdavcen.si" target="_blank" rel="noopener" className="inline-flex h-9 items-center text-background/85 hover:text-background hover:underline">
                  Izračun davkov
                </a>
              </li>
              <li>
                <a href="https://shape-labs.com" target="_blank" rel="noopener" className="inline-flex h-9 items-center text-background/85 hover:text-background hover:underline">
                  Izdelal Shape Labs
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-10 border-t border-background/15 pt-6 text-xs leading-relaxed text-background/55">
          Izračuni so informativni in niso ponudba banke ali finančni nasvet. Pogoje, obrestno mero in
          EOM vedno preverite pri banki.
        </p>
      </div>
    </footer>
  );
}
