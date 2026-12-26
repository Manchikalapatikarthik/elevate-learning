import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { published } from "@/lib/publishedBooks";
import { origin, mergeCatalog, resource } from "@/lib/notebooks";
import { notesCatalog } from "@/lib/notesCatalog";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [sets, posts] = await Promise.all([published(), getAllPosts()]);
  const paths = new Set([
    "/",
    "/about",
    "/contact",
    "/notes",
    "/projects",
    "/blog",
    "/study-timer",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
  ]);
  for (const s of mergeCatalog(sets)) if (s.route) paths.add(s.route);
  for (const s of notesCatalog) if (s.route) paths.add(s.route + "/Notes1");
  paths.add("/notes/microprocessor-and-microcontroller/Notes2");
  for (const p of posts)
    if (p.slug) paths.add("/blog/" + encodeURIComponent(p.slug));
  return [
    ...Array.from(paths, (path) => ({ url: origin + path })),
    ...sets.map((b) => ({
      url: origin + resource(b).href,
      lastModified: new Date(b.updated),
    })),
  ];
}
