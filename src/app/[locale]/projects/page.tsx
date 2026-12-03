import type { Metadata } from "next";
import { pageMetadata } from "@/i18n/metadata";
import { Reveal } from "@/components/v2/reveal";
import {
  Band,
  ClosingCta,
  PageHero,
  SectionTitle,
} from "@/components/v2/page-parts";
import { ProjectCard } from "@/components/v2/project-card";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { SlideshowPanels } from "@/components/v2/photo-panels";
import { photoSet } from "@/content/photo-sets";

export async function generateMetadata(): Promise<Metadata> {
  const { projectsPage } = await getDictionary();
  return pageMetadata("projects", projectsPage.meta);
}

export default async function ProjectsPage() {
  const locale = await getLocale();
  const dict = await getDictionary();
  const { projectsPage, home, germanyPage } = dict;

  return (
    <>
      <PageHero
        eyebrow={projectsPage.eyebrow}
        title={projectsPage.title}
        lead={projectsPage.lead}
      />

      <Band>
        <ul className="grid gap-6 md:grid-cols-2">
          {projectsPage.items.map((p, i) => (
            <Reveal as="li" key={p.code} delay={(i % 2) * 150} variant="scale">
              <ProjectCard
                project={p}
                locale={locale}
                cta={home.projects.cta}
                statusLabel={home.projects.statusLabel}
                level="h2"
              />
            </Reveal>
          ))}
        </ul>
      </Band>

      {/* Photos from the projects */}
      <Band tone="paper">
        <SectionTitle
          eyebrow={dict.photos.projects.eyebrow}
          title={dict.photos.projects.title}
        />
        <SlideshowPanels
          panels={[
            photoSet("projectsAgreements", dict.photos.alt),
            photoSet("projectsPlaces", dict.photos.alt),
            photoSet("projectsPractice", dict.photos.alt),
          ]}
        />
      </Band>

      <ClosingCta locale={locale} dict={dict} cta={germanyPage.cta} />
    </>
  );
}
