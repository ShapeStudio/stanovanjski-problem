import Link from "next/link";
import { Logo } from "@/components/logo";
import { NAV } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="flex h-14 items-center justify-between gap-6 md:h-16">
          <Link href="/" className="shrink-0" aria-label="Stanovanjski problem, domov">
            <Logo />
          </Link>
          <nav aria-label="Glavna navigacija" className="hidden lg:block">
            <ul className="flex items-center gap-1 text-sm font-medium">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex h-10 items-center whitespace-nowrap rounded-full px-3.5 text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link
            href="/kreditna-sposobnost"
            className="inline-flex h-10 shrink-0 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Izračunaj
          </Link>
        </div>
      </div>
      {/* Phones and tablets: one swipeable row of sections. */}
      <nav aria-label="Navigacija po orodjih" className="border-t border-border/70 lg:hidden">
        <ul className="no-scrollbar mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-1.5 text-sm font-medium md:px-6">
          {NAV.map((item) => (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                className="inline-flex h-10 items-center whitespace-nowrap rounded-full px-3 text-foreground/70 transition-colors hover:bg-secondary hover:text-foreground"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
