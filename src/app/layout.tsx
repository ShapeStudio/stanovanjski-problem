import "@/app/globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const inter = Inter({ subsets: ["latin", "latin-ext"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Stanovanjski kredit: izračun, kreditna sposobnost in primerjava bank",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Brezplačni kalkulatorji za nakup stanovanja: koliko kredita lahko dobite, kolikšen bo obrok in katera banka v Sloveniji ponuja najnižjo obrestno mero.",
  openGraph: {
    siteName: SITE_NAME,
    locale: "sl_SI",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sl" suppressHydrationWarning>
      <head>
        <Analytics />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <SiteHeader />
        <main className="mx-auto max-w-6xl px-5 pb-4 pt-10 md:px-8 md:pt-16">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
