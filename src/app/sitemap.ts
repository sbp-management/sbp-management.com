import type { MetadataRoute } from "next";
import { jobDetails } from "@/content/jobs-data";
import { href, locales, paths, type PageKey } from "@/i18n/config";
import { SITE_URL } from "@/i18n/metadata";

/** "November 6, 2026" → "2026-11-06" (date only, so no time zone shifts it). */
const ymd = (date: string) => {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** Keys that are anchors or aliases of another page, so they are not listed twice. */
const SKIP: PageKey[] = ["svcMedtech", "candidates", "jobBoards"];

/** Every page of the relaunched site in every language, including every job listing. */
export default function sitemap(): MetadataRoute.Sitemap {
  const keys = (Object.keys(paths) as PageKey[]).filter(
    (key) => !SKIP.includes(key),
  );
  // Each language version is listed, with links to its translations (hreflang).
  const pages = locales.flatMap((locale) =>
    keys.map((key) => ({
      url: `${SITE_URL}${href(locale, key)}`,
      priority: key === "home" ? 1 : 0.7,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [l, `${SITE_URL}${href(l, key)}`])),
          // German is the main language, also for visitors whose language isn't offered.
          "x-default": `${SITE_URL}${href("de", key)}`,
        },
      },
    })),
  );
  const jobs = locales.flatMap((locale) =>
    jobDetails.map((job) => ({
      url: `${SITE_URL}${href(locale, "jobsGermany")}/${job.slug}`,
      priority: 0.4,
      // Listings don't change after publication, so their date is the last change.
      lastModified: ymd(job.date),
      alternates: {
        languages: {
          ...Object.fromEntries(
            locales.map((l) => [l, `${SITE_URL}${href(l, "jobsGermany")}/${job.slug}`]),
          ),
          "x-default": `${SITE_URL}${href("de", "jobsGermany")}/${job.slug}`,
        },
      },
    })),
  );
  return [...pages, ...jobs];
}
