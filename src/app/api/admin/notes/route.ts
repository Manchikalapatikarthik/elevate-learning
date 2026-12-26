import { verifyAdmin } from "@/lib/verifyAdmin";
import { books } from "@/lib/publishedBooks";
import { notesCatalog } from "@/lib/notesCatalog";
import { slugify, subjectKey, type Book } from "@/lib/notebooks";
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
export async function GET() {
  if (!(await verifyAdmin())) return fail("Admin login required", 403);
  return Response.json(
    (await books.get()).docs.map((d) => d.data()),
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function POST(req: Request) {
  if (
    !(await verifyAdmin()) ||
    req.headers.get("origin") !== new URL(req.url).origin ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return fail("Check your admin session and site origin.", 403);
  const v = await req.json().catch(() => null);
  if (!v || typeof v.name !== "string") return fail("Missing subject");
  const slug = slugify(v.name);
  if (!/^[a-z0-9][a-z0-9-]{0,89}$/.test(slug) || slug === "__proto__")
    return fail("Invalid subject");
  if (v.id && !/^[a-zA-Z0-9]{20}$/.test(v.id)) return fail("Invalid ID");
  const doc = v.id ? books.doc(v.id) : books.doc();
  return books.firestore.runTransaction(async (tx) => {
    const old = (await tx.get(doc)).data() as Book | undefined;
    if (v.id && (!old || old.updated !== v.updated || old.slug !== slug))
      return fail("Record changed. Refresh before editing.", 409);
    if (v.remove === true && old) {
      tx.delete(doc);
      return Response.json({ ok: true });
    }
    const siblings = (await tx.get(books.where("slug", "==", slug))).docs.map(
      (d) => d.data() as Book,
    );
    const known =
      notesCatalog.find((s) => subjectKey(s) === slug) ?? siblings[0];
    const name = known?.name ?? v.name.trim(),
      semester = known?.semester ?? v.semester;
    const { title, description, images, published, seo } = v;
    if (
      [name, semester, title, description].some(
        (t) => typeof t !== "string" || !t.trim(),
      ) ||
      name.length > 90 ||
      semester.length > 40 ||
      title.length > 90 ||
      description.length > 600 ||
      typeof published !== "boolean" ||
      typeof seo !== "string" ||
      seo.length > 120
    )
      return fail("Check subject, semester, set title and summary.");
    if (
      siblings.some(
        (b) =>
          b.id !== doc.id &&
          b.title.toLowerCase() === title.trim().toLowerCase(),
      )
    )
      return fail("This set title already exists.");
    if (
      !Array.isArray(images) ||
      !images.length ||
      images.length > 250 ||
      images.some(
        (url) =>
          typeof url !== "string" ||
          !/^https:\/\/[a-z0-9-]+\.ufs\.sh\/f\/[a-zA-Z0-9_-]{1,220}$/.test(url),
      )
    )
      return fail("Expected 1–250 UploadThing page images.");
    const book: Book = {
      id: doc.id,
      slug,
      name,
      semester,
      title: title.trim(),
      description: description.trim(),
      images,
      published,
      seo: seo.trim(),
      updated: Date.now(),
    };
    tx.set(doc, book);
    return Response.json(book);
  });
}
