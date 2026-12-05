import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPublishedProjects } from "@/lib/public-projects";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PublicProjects } from "@/components/public-projects";

type Props = { params: Promise<{ locale: string }> };

export default async function ProjectsPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const copy = getDictionary(locale).sections.projects;
  const projects = await getPublishedProjects(locale);

  return (
    <main>
      <SiteHeader locale={locale} currentPath="projects" />
      <section className="page-hero"><div className="section-wrap">
        <p className="eyebrow"><span className="eyebrow-line" />{copy.eyebrow}</p>
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
      </div></section>
      <section className="directory-section section-wrap">
        <PublicProjects locale={locale} projects={projects} emptyMessage={copy.note} />
      </section>
      <SiteFooter locale={locale} />
    </main>
  );
}
