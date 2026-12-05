import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getPublishedProject } from "@/lib/public-projects";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import styles from "@/components/public-projects.module.css";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) return {};
  const project = await getPublishedProject(rawLocale, slug);
  if (!project) return {};
  return {
    title: project.title + " | NSOMEX Group",
    description: project.summary || undefined,
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale;
  const project = await getPublishedProject(locale, slug);
  if (!project) notFound();
  const backLabel = getDictionary(locale).navigation.projects;
  const cover = project.media.find((item) => item.role === "cover") ?? project.media.find((item) => item.role === "gallery");
  const gallery = project.media.filter((item) => item.role === "gallery" && item.url !== cover?.url);
  const location = [project.location_name, project.city, project.region, project.country_code].filter(Boolean).join(", ");

  return (
    <main>
      <SiteHeader locale={locale} currentPath="projects" />
      <section className="page-hero"><div className="section-wrap">
        <Link className={styles.back} href={"/" + locale + "/projects"}>← {backLabel}</Link>
        <div className={styles.detailIntro}>
          <span className={styles.category}>{project.project_type.replaceAll("-", " ")}</span>
          <h1>{project.title}</h1>
          {project.summary && <p>{project.summary}</p>}
          <div className={styles.meta}>
            {location && <span>{location}</span>}
            {project.completed_on && <span>{new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en", { dateStyle: "medium" }).format(new Date(project.completed_on))}</span>}
          </div>
        </div>
      </div></section>
      {cover && <div className={"section-wrap " + styles.heroImage}><Image src={cover.url} alt={project.title} fill sizes="100vw" unoptimized /></div>}
      {project.description && <section className={"section-wrap " + styles.body}><p>{project.description}</p></section>}
      {gallery.length > 0 && <section className={"section-wrap " + styles.gallery}>
        {gallery.map((item) => <div className={styles.galleryItem} key={item.url}><Image src={item.url} alt={project.title} fill sizes="(max-width: 700px) 100vw, 50vw" unoptimized /></div>)}
      </section>}
      <SiteFooter locale={locale} />
    </main>
  );
}
