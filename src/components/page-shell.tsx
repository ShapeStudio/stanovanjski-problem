import * as React from "react";

/** Page title block shared by every page. */
export function PageIntro({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-10 max-w-3xl md:mb-14">
      {eyebrow && (
        <div className="mb-3 text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</div>
      )}
      <h1 className="text-[2.25rem] font-semibold leading-[1.08] md:text-6xl md:leading-[1.04]">{title}</h1>
      {children && (
        <div className="mt-5 space-y-2 text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed">
          {children}
        </div>
      )}
    </div>
  );
}

/** A titled block of a page; keeps vertical rhythm consistent. */
export function Section({
  title,
  description,
  id,
  className = "",
  children,
}: {
  title?: string;
  description?: React.ReactNode;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={`mt-16 scroll-mt-28 md:mt-24 ${className}`}>
      {title && (
        <div className="mb-6 max-w-2xl md:mb-8">
          <h2 className="text-2xl font-semibold leading-tight md:text-4xl">{title}</h2>
          {description && <p className="mt-3 text-muted-foreground md:text-lg">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

/** Long-form explanatory text under a tool. */
export function Prose({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-16 max-w-2xl space-y-4 text-[17px] leading-[1.7] text-foreground/80 md:mt-24 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2:first-child]:mt-0 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:text-foreground md:[&_h2]:text-3xl [&_h3]:mt-8 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
      {children}
    </div>
  );
}

export interface FaqItem {
  q: string;
  a: string;
}

/** Visible FAQ plus matching FAQPage structured data. */
export function Faq({ items }: { items: FaqItem[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
  return (
    <section className="mt-16 max-w-2xl md:mt-24">
      <h2 className="text-2xl font-semibold leading-tight md:text-3xl">Pogosta vprašanja</h2>
      <dl className="mt-6 divide-y border-y">
        {items.map((i) => (
          <div key={i.q} className="py-5">
            <dt className="text-[17px] font-semibold">{i.q}</dt>
            <dd className="mt-2 leading-relaxed text-muted-foreground">{i.a}</dd>
          </div>
        ))}
      </dl>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
}

export function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl bg-secondary p-5 md:p-6">
      <div className="text-sm font-medium text-muted-foreground">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums md:text-4xl">{value}</div>
      {hint && <div className="mt-2 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}
