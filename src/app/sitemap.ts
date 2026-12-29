import type { MetadataRoute } from "next";
import { BANK_PAGES } from "@/lib/bank-pages";
import { PRICED } from "@/lib/municipalities";
import { MORE, NAV, SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...[...NAV, ...MORE].map((item) => ({
      url: `${SITE_URL}${item.href}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...BANK_PAGES.map((b) => ({
      url: `${SITE_URL}/stanovanjski-kredit/${b.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...PRICED.map((m) => ({
      url: `${SITE_URL}/cene-stanovanj/${m.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
