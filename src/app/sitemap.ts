import type { MetadataRoute } from "next";

const BASE_URL = "https://www.nsomex.com";

const locales = ["en", "fr"] as const;

const pages = [
  {
    path: "",
    priority: 1.0,
    changeFrequency: "weekly" as const,
  },
  {
    path: "/about",
    priority: 0.8,
    changeFrequency: "monthly" as const,
  },
  {
    path: "/divisions",
    priority: 0.9,
    changeFrequency: "monthly" as const,
  },
  {
    path: "/projects",
    priority: 0.8,
    changeFrequency: "weekly" as const,
  },
  {
    path: "/insights",
    priority: 0.8,
    changeFrequency: "weekly" as const,
  },
  {
    path: "/contact",
    priority: 0.7,
    changeFrequency: "yearly" as const,
  },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((locale) =>
    pages.map((page) => {
      const languages = {
        en: `${BASE_URL}/en${page.path}`,
        fr: `${BASE_URL}/fr${page.path}`,
      };

      return {
        url: `${BASE_URL}/${locale}${page.path}`,
        lastModified: new Date(),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages,
        },
      };
    })
  );
}