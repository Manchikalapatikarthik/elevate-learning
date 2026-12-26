import { notesCatalog, type NoteSubject } from "./notesCatalog";
export type Book = {
  id: string;
  name: string;
  slug: string;
  semester: string;
  title: string;
  description: string;
  images: string[];
  published: boolean;
  updated: number;
  seo: string;
};
export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const subjectKey = (s: NoteSubject) =>
  s.route?.split("/").pop() || slugify(s.name);
export function mergeCatalog(books: Book[]) {
  const rows: (NoteSubject & { preview?: string })[] = notesCatalog.map(
    (s) => ({ ...s }),
  );
  for (const b of books) {
    if (!b.published) continue;
    let row = rows.find((s) => subjectKey(s) === b.slug);
    if (!row) {
      row = { name: b.name, semester: b.semester };
      rows.push(row);
    }
    row.route = "/notes/" + b.slug;
    row.preview ??= b.images[0];
  }
  return rows;
}
export function resource(b: Book) {
  return {
    title: b.title,
    description: b.description,
    href: "/notebooks/" + b.id,
    type: "notes" as const,
    totalPages: b.images.length,
    previewSrc: b.images[0],
    storageKey: "elevit-book-" + b.id,
  };
}
export const origin = "https://www.elevateorbit.in";
export function meta(path: string, title: string, description: string) {
  const url = origin + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "ELEVIT" },
    twitter: { card: "summary" as const, title, description },
  };
}
