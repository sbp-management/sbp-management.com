import type { Metadata } from "next";
import { JsonLd } from "@/components/v2/json-ld";
import {
  Band,
  PageHero,
  SplitText,
  SquareList,
} from "@/components/v2/page-parts";
import { Reveal } from "@/components/v2/reveal";
import { ButtonLink, Eyebrow, Heading } from "@/components/v2/ui";
import { company } from "@/content/site";
import { href, type Locale } from "@/i18n/config";
import { getDictionary, getLocale, type Dictionary } from "@/i18n/dictionaries";
import { pageMetadata, SITE_URL } from "@/i18n/metadata";

/**
 * Where applications go. The subject stays German in every language, so the team can filter
 * applications in one inbox.
 */
const APPLY_EMAIL = "s.banda@sbp-management.com";
const APPLY_SUBJECT = "Bewerbung Backoffice Berlin";
const APPLY_HREF = `mailto:${APPLY_EMAIL}?subject=${encodeURIComponent(APPLY_SUBJECT)}`;
/** Date the position was published (Google for Jobs). */
const POSTED = "2026-12-17";

export async function generateMetadata(): Promise<Metadata> {
  const { sbpCareers } = await getDictionary();
  return pageMetadata("sbpCareers", sbpCareers.meta, { absoluteTitle: true });
}

/** Google for Jobs data (schema.org JobPosting): SBP's own office, so the real address is given. */
function jobPosting(t: Dictionary["sbpCareers"], locale: Locale) {
  const section = (title: string, items: readonly string[], note?: string) =>
    `<h3>${title}</h3><ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>${note ? `<p>${note}</p>` : ""}`;
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: t.title,
    description: [
      `<p>${t.lead}</p>`,
      ...t.about.body.map((p) => `<p>${p}</p>`),
      `<p>${t.audience.intro}</p>`,
      section(t.audience.title, t.audience.items, t.audience.note),
      section(t.office.title, t.office.items, t.office.note),
      section(t.tasks.title, t.tasks.items, t.tasks.note),
      section(t.profile.title, t.profile.items, t.profile.note),
      section(t.offer.title, t.offer.items),
      `<p>${t.howTo.body} ${t.howTo.emailLabel}: ${APPLY_EMAIL}, ${t.howTo.subjectLabel}: ${APPLY_SUBJECT}</p>`,
    ]
      .join("")
      .replace(/&/g, "&amp;"),
    datePosted: POSTED,
    employmentType: ["FULL_TIME", "PART_TIME"],
    hiringOrganization: {
      "@type": "Organization",
      name: company.name,
      url: SITE_URL,
      logo: `${SITE_URL}/images/sbp-logo.png`,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Grußdorfstraße 3a",
        postalCode: "13507",
        addressLocality: "Berlin",
        addressRegion: "Berlin",
        addressCountry: "DE",
      },
    },
    industry: "Healthcare",
    occupationalCategory: "Office and administrative support",
    responsibilities: t.tasks.items.join("; "),
    qualifications: t.profile.items.join("; "),
    jobBenefits: t.offer.items.join("; "),
    url: `${SITE_URL}${href(locale, "sbpCareers")}`,
  };
}

/** Karriere bei SBP: open positions in SBP Management's own team (first: back office, Berlin-Tegel). */
export default async function SbpCareersPage() {
  const locale = await getLocale();
  const { sbpCareers: t } = await getDictionary();

  return (
    <>
      <JsonLd data={jobPosting(t, locale)} />
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
        <dl className="mt-12 flex flex-wrap gap-x-14 gap-y-6 border-t border-ink/15 pt-8">
          {t.facts.map((f) => (
            <div key={f.label}>
              <dt className="text-[0.75rem] font-bold tracking-[0.1em] text-muted uppercase">
                {f.label}
              </dt>
              <dd className="mt-1.5 font-display text-[1.375rem] leading-snug text-ink">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
        <ButtonLink href="#apply" className="mt-10">
          {t.apply}
        </ButtonLink>
      </PageHero>

      <Band>
        <SplitText eyebrow={t.about.eyebrow} title={t.about.title} body={t.about.body} />
      </Band>

      <Band tone="paper">
        <SplitText eyebrow={t.audience.eyebrow} title={t.audience.title} body={t.audience.intro}>
          <div className="mt-8">
            <SquareList items={t.audience.items} columns={1} />
          </div>
          <p className="mt-8 text-[1.0625rem] leading-relaxed font-semibold text-ink">
            {t.audience.note}
          </p>
        </SplitText>
      </Band>

      <Band>
        <SplitText eyebrow={t.office.eyebrow} title={t.office.title} body={t.office.body}>
          <div className="mt-8">
            <SquareList items={t.office.items} />
          </div>
          <p className="mt-8 text-[1.0625rem] leading-relaxed">{t.office.note}</p>
        </SplitText>
      </Band>

      <Band tone="paper">
        <SplitText eyebrow={t.tasks.eyebrow} title={t.tasks.title} body={t.tasks.intro}>
          <div className="mt-8">
            <SquareList items={t.tasks.items} columns={1} />
          </div>
          <p className="mt-8 text-[1.0625rem] leading-relaxed">{t.tasks.note}</p>
        </SplitText>
      </Band>

      <Band>
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <Eyebrow>{t.profile.eyebrow}</Eyebrow>
            <Heading size="md" className="mb-8">
              {t.profile.title}
            </Heading>
            <SquareList items={t.profile.items} columns={1} />
            <p className="mt-8 text-[1.0625rem] leading-relaxed">{t.profile.note}</p>
          </Reveal>
          <Reveal>
            <Eyebrow>{t.offer.eyebrow}</Eyebrow>
            <Heading size="md" className="mb-8">
              {t.offer.title}
            </Heading>
            <SquareList items={t.offer.items} columns={1} />
          </Reveal>
        </div>
      </Band>

      <Band tone="ink" id="apply" className="scroll-mt-20">
        <Reveal className="max-w-[46rem]">
          <Eyebrow tone="light">{t.howTo.eyebrow}</Eyebrow>
          <Heading className="text-white">{t.howTo.title}</Heading>
          <p className="mt-6 text-[1.125rem] leading-relaxed">{t.howTo.body}</p>
          <dl className="mt-8 grid gap-x-10 gap-y-4 text-[1.0625rem] sm:grid-cols-[auto_1fr]">
            <dt className="font-semibold text-white">{t.howTo.emailLabel}</dt>
            <dd>
              <a
                href={APPLY_HREF}
                className="text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
              >
                {APPLY_EMAIL}
              </a>
            </dd>
            <dt className="font-semibold text-white">{t.howTo.subjectLabel}</dt>
            <dd lang="de">{APPLY_SUBJECT}</dd>
          </dl>
          <ButtonLink href={APPLY_HREF} variant="light" className="mt-10">
            {t.howTo.button}
          </ButtonLink>
          <p className="mt-12 text-[1.0625rem] leading-relaxed">{t.howTo.questions}</p>
          <p className="mt-4 text-[1.0625rem]">
            {t.howTo.phoneLabel}:{" "}
            <a
              href={company.phoneHref}
              className="font-semibold text-white underline-offset-4 hover:underline"
            >
              {company.phone}
            </a>
          </p>
          <p className="mt-10 font-display text-[1.5rem] leading-snug text-white">
            {t.howTo.closing}
          </p>
        </Reveal>
      </Band>
    </>
  );
}
