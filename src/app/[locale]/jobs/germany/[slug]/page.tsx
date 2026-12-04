import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContactFormV2 } from "@/components/v2/contact-form";
import { JsonLd } from "@/components/v2/json-ld";
import { JobArticle } from "@/components/v2/job-article";
import { PhotoSlideshow } from "@/components/v2/photo-slideshow";
import { Reveal } from "@/components/v2/reveal";
import { Review } from "@/components/v2/review";
import { ArrowRight, Container, Eyebrow, TextLink } from "@/components/v2/ui";
import {
  JOB_LOCATION_DETAIL,
  jobArticle,
  jobCity,
  jobMetaDescription,
  jobProfile,
  jobSupport,
  jobTasks,
  jobTitle,
} from "@/content/job-text";
import { JOB_PHOTOS } from "@/content/job-photos";
import { jobDetails } from "@/content/jobs-data";
import { company } from "@/content/site";
import type { Block, JobDetail, Seg } from "@/content/types";
import { href, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { pathMetadata, SITE_URL } from "@/i18n/metadata";

/** Path of one listing in a given language. */
const jobPath = (locale: Locale, slug: string) =>
  `${href(locale, "jobsGermany")}/${slug}`;

/** How many similar positions are shown under a listing. */
const RELATED = 4;

export function generateStaticParams() {
  return jobDetails.map((job) => ({ slug: job.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/jobs/germany/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = jobDetails.find((j) => j.slug === slug);
  if (!job) return {};
  const locale = await getLocale();
  return pathMetadata(
    (l) => jobPath(l, slug),
    {
      title: jobTitle(job, locale),
      description: jobMetaDescription(job, locale),
    },
    { absoluteTitle: true },
  );
}

/** Listing text as simple HTML, for the job description search engines show. */
const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const segs = (text: Seg[]) =>
  text.map((s) => (s.br ? "<br>" : esc(s.t ?? ""))).join("");
function blocksToHtml(blocks: Block[]) {
  return blocks
    .map((b) => {
      if ("items" in b)
        return `<${b.type}>${b.items.map((i) => `<li>${segs(i)}</li>`).join("")}</${b.type}>`;
      const tag = b.type === "quote" ? "p" : b.type;
      return `<${tag}>${segs(b.text)}</${tag}>`;
    })
    .join("");
}

/** Date in the listing as YYYY-MM-DD. */
function isoDate(date: string) {
  const d = new Date(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** occupationalCategory for Google for Jobs, by profession. */
function occupationalCategory(job: JobDetail) {
  if (job.profession === "nurse") return "Registered Nurse";
  if (job.profession === "midwife") return "Midwife";
  return "Physician";
}

/**
 * The one recruiting contact shown with a photo on every listing (job.author holds "Name | Role").
 * Update these here if the contact changes; they aren't per-job since there's only ever one.
 */
const CONTACT_PHOTO = "/images/team/ana-zakarashvili-2026-11-19.jpg";
const CONTACT_EMAIL = "a.zakarashvili@sbp-management.com";
const CONTACT_WHATSAPP = "+49 172 76 21292";
const CONTACT_WHATSAPP_HREF = "https://wa.me/491727621292";

/** Review mark (local preview only) on the hero pictures. */
const PHOTO_NOTE =
  "Hero pictures reuse the AI images of the Meta ads (2026-12-04). Confirm with Nikola that they may be used on the website too; S08 B, S11 A and S16 B were flagged for his check in the ad review. Listings for radiology, trauma surgery, gynaecology and general medicine have no picture yet.";

/** Career guide page to link to, by profession. */
function careerGuidePath(job: JobDetail) {
  if (job.profession === "nurse") return "careerNurses" as const;
  if (job.profession === "midwife") return "careerMidwives" as const;
  return "careerDoctors" as const;
}

/**
 * Google for Jobs data (schema.org JobPosting) for one listing in one language; SBP Management is
 * the contact, the hospital is not named.
 */
function jobPosting(job: JobDetail, locale: Locale, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: jobTitle(job, locale),
    description: blocksToHtml(jobArticle(job, locale)),
    datePosted: isoDate(job.date),
    validThrough: `${job.validThrough}T23:59:59+01:00`,
    identifier: {
      "@type": "PropertyValue",
      name: company.name,
      value: job.category,
    },
    hiringOrganization: {
      "@type": "Organization",
      name: company.name,
      sameAs: SITE_URL,
      logo: `${SITE_URL}/images/sbp-logo.png`,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        // In "region" mode we don't have one postal code for an entire Bundesland, so both the
        // locality and the postal code are left out rather than publishing a wrong/fake one.
        ...(JOB_LOCATION_DETAIL === "exact"
          ? { addressLocality: job.location.city, postalCode: job.location.postalCode }
          : { addressLocality: job.location.region }),
        addressRegion: job.location.region,
        addressCountry: "DE",
      },
    },
    industry: "Healthcare",
    occupationalCategory: occupationalCategory(job),
    responsibilities: jobTasks(job, locale).join("; "),
    qualifications: jobProfile(job, locale).join("; "),
    jobBenefits: jobSupport(job, locale).join("; "),
    directApply: true,
    url,
  };
}

/** Other open positions, the same department first, then the same town. */
function relatedJobs(job: JobDetail) {
  const score = (j: JobDetail) =>
    (j.department === job.department ? 2 : 0) +
    (j.location.city === job.location.city ? 1 : 0);
  return jobDetails
    .filter((j) => j.slug !== job.slug)
    .map((j, i) => ({ j, i, s: score(j) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, RELATED)
    .map(({ j }) => j);
}

/**
 * One job listing: header, listing text in the visitor's language, application form, similar
 * positions and a link to the guide for doctors.
 */
export default async function JobListingPage({
  params,
}: PageProps<"/[locale]/jobs/germany/[slug]">) {
  const { slug } = await params;
  const job = jobDetails.find((j) => j.slug === slug);
  if (!job) notFound();

  const locale = await getLocale();
  const dict = await getDictionary();
  const { jobListing: t, jobRegions, contactPage, jobFilter } = dict;
  const published = new Date(job.date);
  const date = Number.isNaN(published.getTime())
    ? job.date
    : published.toLocaleDateString(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
  const related = relatedJobs(job);
  const photos = JOB_PHOTOS[job.slug];
  const label = photos ? "text-white/85" : "text-muted";
  const strong = photos ? "text-white" : "text-ink";
  const [contactName, contactRole] = job.author.split("|").map((p) => p.trim());
  const contactLink = `mt-1 block text-[0.8125rem] underline decoration-current/30 underline-offset-4 hover:decoration-current ${strong}`;

  /** Recruiting contact with a photo: right of the headline, or under it when the hero has pictures. */
  const contact = (
    <div
      className={`flex shrink-0 items-center gap-4 ${photos ? "mt-10" : "lg:flex-col lg:items-end lg:text-right"}`}
    >
      <div className="size-16 shrink-0 overflow-hidden rounded-full bg-paper ring-1 ring-line sm:size-20">
        <Image
          src={CONTACT_PHOTO}
          alt={contactName ?? job.author}
          width={80}
          height={80}
          sizes="80px"
          className="size-full object-cover"
        />
      </div>
      <dl className="text-[0.9375rem]">
        <dt className={`text-[0.75rem] font-bold tracking-[0.1em] uppercase ${label}`}>
          {t.contact}
        </dt>
        <dd lang="de" className={`mt-1 ${strong}`}>
          {contactName}
          <span className={`block text-[0.8125rem] ${label}`}>{contactRole}</span>
          <a href={`mailto:${CONTACT_EMAIL}`} className={`${contactLink} mt-2`}>
            {CONTACT_EMAIL}
          </a>
          <a
            href={CONTACT_WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className={contactLink}
          >
            WhatsApp: {CONTACT_WHATSAPP}
          </a>
        </dd>
      </dl>
    </div>
  );

  return (
    <>
      <JsonLd
        data={jobPosting(job, locale, `${SITE_URL}${jobPath(locale, slug)}`)}
      />
      <section
        className={
          photos
            ? "relative isolate overflow-hidden bg-ink pt-14 pb-20 text-white/80 lg:pt-20 lg:pb-24"
            : "bg-paper pt-14 pb-14 lg:pt-20 lg:pb-20"
        }
      >
        {photos && (
          // The listing's pictures, cross-fading slowly; on large screens they fill the right part
          // and fade into navy behind the text, on phones they sit dimmed behind it.
          <div aria-hidden className="absolute inset-0 -z-10 lg:left-auto lg:w-[62%]">
            <PhotoSlideshow
              slides={photos.map((src) => ({ src, alt: "" }))}
              sizes="(min-width: 1024px) 62vw, 100vw"
              className="object-cover object-[70%_30%]"
              priority
              fade
              hold={9000}
            />
            <div className="hc-scrim-job absolute inset-0 z-[2] bg-ink/80 lg:bg-transparent lg:bg-linear-to-r lg:from-ink lg:from-20% lg:via-ink/80 lg:via-45% lg:to-transparent lg:to-80%" />
            <div className="absolute inset-x-0 bottom-0 z-[2] h-1/3 bg-linear-to-t from-ink to-transparent" />
          </div>
        )}
        <Container>
          <TextLink
            href={`${href(locale, "jobsGermany")}#openings`}
            className={`mb-10 ${photos ? "text-white" : "text-ink"}`}
          >
            {t.back}
          </TextLink>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
            <div className="min-w-0">
              <Eyebrow tone={photos ? "light" : "brand"}>
                {t.eyebrow} · {jobRegions.germany.openings.ref} {job.category}
              </Eyebrow>
              <h1
                className={`font-display text-[clamp(2rem,1.3rem+2.4vw,3.5rem)] leading-[1.08] font-medium tracking-[-0.02em] ${photos ? "max-w-[40rem] text-white" : "max-w-[48rem]"}`}
              >
                {jobTitle(job, locale)}
              </h1>
              <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 text-[0.9375rem]">
                <div>
                  <dt className={`text-[0.75rem] font-bold tracking-[0.1em] uppercase ${label}`}>
                    {t.published}
                  </dt>
                  <dd className={`mt-1 ${strong}`}>{date}</dd>
                </div>
                <div>
                  <dt className={`text-[0.75rem] font-bold tracking-[0.1em] uppercase ${label}`}>
                    {jobFilter.department}
                  </dt>
                  <dd className={`mt-1 ${strong}`}>
                    {jobFilter.departments[job.department]} ·{" "}
                    {jobCity(job, locale)}
                  </dd>
                </div>
              </dl>
              {/* With pictures the contact sits under the headline, so it doesn't cover the people. */}
              {photos && contact}
            </div>
            {!photos && contact}
          </div>
        </Container>
        {photos && (
          // Campaign rule: AI-generated people are always labelled.
          <Review kind="approve" note={PHOTO_NOTE} inline>
            <p className="absolute right-4 bottom-3 bg-ink/85 px-2 py-0.5 text-[0.6875rem] text-white sm:right-6">
              {t.aiImage}
            </p>
          </Review>
        )}
      </section>

      <section className="py-16 lg:py-24">
        <Container className="grid gap-16 lg:grid-cols-[1.5fr_1fr] lg:gap-20">
          <Reveal>
            <div className="max-w-[46rem]">
              <JobArticle blocks={jobArticle(job, locale)} />
              <p className="mt-10">
                <TextLink
                  href={href(locale, careerGuidePath(job))}
                  className="text-ink"
                >
                  {jobFilter.guide[job.profession ?? "physician"]}
                </TextLink>
              </p>
            </div>
          </Reveal>
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <div className="border border-line bg-paper p-6 sm:p-8">
              <h2 className="font-display text-[1.75rem] leading-tight font-medium">
                {t.applyTitle}
              </h2>
              <p className="mt-3 mb-8 text-[0.9375rem] leading-relaxed">
                {t.applyBody}
              </p>
              {/* SBP reads applications in German, so the German title goes with them. */}
              <ContactFormV2
                copy={contactPage.form}
                privacyHref={href(locale, "privacy")}
                job={{ title: jobTitle(job, "de"), error: t.jobError }}
              />
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Similar positions: keeps visitors on the site and links every listing to others. */}
      <section className="border-t border-line bg-paper py-16 lg:py-20">
        <Container>
          <h2 className="font-display text-[1.75rem] leading-tight font-medium">
            {jobFilter.related}
          </h2>
          <ul className="mt-8 border-t border-line">
            {related.map((r) => (
              <li key={r.slug} className="border-b border-line">
                <Link
                  href={jobPath(locale, r.slug)}
                  className="group grid gap-2 py-5 transition-colors hover:bg-white sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6 sm:px-4"
                >
                  <span>
                    <span className="block font-display text-[1.25rem] leading-snug text-ink group-hover:text-brand">
                      {jobTitle(r, locale)}
                    </span>
                    <span className="mt-1 block text-[0.875rem] text-muted">
                      {jobFilter.departments[r.department]} ·{" "}
                      {jobCity(r, locale)}
                    </span>
                  </span>
                  <span className="flex items-center gap-2 text-[0.875rem] font-semibold text-ink group-hover:text-brand">
                    {jobRegions.germany.openings.view}
                    <ArrowRight className="transition-transform duration-200 group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
