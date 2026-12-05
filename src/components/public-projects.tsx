import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { PublicProject } from "@/lib/public-projects";
import styles from "./public-projects.module.css";

export function PublicProjects({ locale, projects, emptyMessage }: {
  locale: Locale;
  projects: PublicProject[];
  emptyMessage: string;
}) {
  if (!projects.length) return <p className={styles.empty}>{emptyMessage}</p>;

  return (
    <div className={styles.grid}>
      {projects.map((project) => {
        const cover = project.media.find((item) => item.role === "cover") ?? project.media.find((item) => item.role === "gallery");
        const location = [project.city, project.region, project.country_code].filter(Boolean).join(", ");
        return (
          <article className={styles.card} key={project.id}>
            <Link className={styles.cardLink} href={"/" + locale + "/projects/" + project.slug}>
              <div className={styles.cover}>
                {cover ? <Image src={cover.url} alt={project.title} fill sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw" unoptimized /> : <div className={styles.coverFallback} />}
              </div>
              <div className={styles.cardBody}>
                <span className={styles.category}>{project.project_type.replaceAll("-", " ")}</span>
                <h2>{project.title}</h2>
                {project.summary && <p>{project.summary}</p>}
                {location && <span className={styles.location}>{location}</span>}
                <span className={styles.arrow} aria-hidden="true">↗</span>
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );
}
