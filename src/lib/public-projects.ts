import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/i18n/config";

export type PublicProjectMedia = {
  role: "cover" | "gallery" | "video" | "document";
  url: string;
  filename: string;
  mimeType: string;
};

export type PublicProject = {
  id: string;
  slug: string;
  project_type: string;
  location_name: string | null;
  city: string | null;
  region: string | null;
  country_code: string | null;
  started_on: string | null;
  completed_on: string | null;
  is_featured: boolean;
  published_at: string;
  title: string;
  summary: string | null;
  description: string | null;
  media: PublicProjectMedia[];
};

type ProjectRow = Omit<PublicProject, "title" | "summary" | "description" | "media"> & {
  project_translations: Array<{
    locale_code: string;
    title: string;
    summary: string | null;
    description: string | null;
  }>;
};

type ProjectMediaRow = {
  project_id: string;
  media_role: PublicProjectMedia["role"];
  sort_order: number;
  media_assets: {
    bucket_name: string;
    object_path: string;
    original_filename: string;
    mime_type: string;
    status: string;
  } | null;
};

async function loadProjects(locale: Locale, slug?: string): Promise<PublicProject[]> {
  const supabase = await createClient();
  if (!supabase) return [];

  let query = supabase
    .from("projects")
    .select("id,slug,project_type,location_name,city,region,country_code,started_on,completed_on,is_featured,published_at,project_translations!inner(locale_code,title,summary,description)")
    .eq("status", "published")
    .lte("published_at", new Date().toISOString())
    .eq("project_translations.locale_code", locale)
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("published_at", { ascending: false });

  if (slug) query = query.eq("slug", slug);

  const { data, error } = await query;
  if (error || !data) return [];

  const rows = data as unknown as ProjectRow[];
  if (!rows.length) return [];

  const { data: mediaRows } = await supabase
    .from("project_media")
    .select("project_id,media_role,sort_order,media_assets!inner(bucket_name,object_path,original_filename,mime_type,status)")
    .in("project_id", rows.map((row) => row.id))
    .in("media_role", ["cover", "gallery", "video"])
    .eq("media_assets.status", "published")
    .order("sort_order", { ascending: true });

  const mediaByProject = new Map<string, PublicProjectMedia[]>();
  for (const link of (mediaRows ?? []) as unknown as ProjectMediaRow[]) {
    const asset = link.media_assets;
    if (!asset) continue;
    const { data: signed } = await supabase.storage
      .from(asset.bucket_name)
      .createSignedUrl(asset.object_path, 60 * 60);
    if (!signed?.signedUrl) continue;
    const current = mediaByProject.get(link.project_id) ?? [];
    current.push({
      role: link.media_role,
      url: signed.signedUrl,
      filename: asset.original_filename,
      mimeType: asset.mime_type,
    });
    mediaByProject.set(link.project_id, current);
  }

  return rows.flatMap((row) => {
    const translation = row.project_translations.find((item) => item.locale_code === locale);
    if (!translation) return [];
    return [{
      id: row.id,
      slug: row.slug,
      project_type: row.project_type,
      location_name: row.location_name,
      city: row.city,
      region: row.region,
      country_code: row.country_code,
      started_on: row.started_on,
      completed_on: row.completed_on,
      is_featured: row.is_featured,
      published_at: row.published_at,
      title: translation.title,
      summary: translation.summary,
      description: translation.description,
      media: mediaByProject.get(row.id) ?? [],
    }];
  });
}

export async function getPublishedProjects(locale: Locale): Promise<PublicProject[]> {
  return loadProjects(locale);
}

export async function getPublishedProject(locale: Locale, slug: string): Promise<PublicProject | null> {
  const projects = await loadProjects(locale, slug);
  return projects[0] ?? null;
}
