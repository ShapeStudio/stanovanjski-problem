export const SITE_URL = "https://stanovanjskiproblem.com";
export const SITE_NAME = "Stanovanjski problem";

export const NAV = [
  { href: "/kreditna-sposobnost", label: "Kreditna sposobnost" },
  { href: "/kje-si-lahko-privoscim-stanovanje", label: "Zemljevid" },
  { href: "/izracun-kredita", label: "Izračun kredita" },
  { href: "/primerjava-stanovanjskih-kreditov", label: "Primerjava bank" },
  { href: "/euribor", label: "Euribor" },
  { href: "/kalkulator-premozenja", label: "Varčevanje" },
] as const;

/** Pages outside the main navigation: listed in the footer, the home tool grid and the sitemap. */
export const MORE = [
  { href: "/obrestne-mere-za-depozite", label: "Obrestne mere za depozite" },
  { href: "/fiksna-ali-spremenljiva-obrestna-mera", label: "Fiksna ali spremenljiva mera" },
  { href: "/cene-stanovanj", label: "Cene stanovanj po občinah" },
] as const;
