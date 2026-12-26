import { notFound } from "next/navigation";
import CombinedNotesPage from "../../components/CombinedNotesPage";
import { published } from "@/lib/publishedBooks";
import { resource, origin, meta } from "@/lib/notebooks";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
async function get({ params }: Props) {
  const { id } = await params;
  return (await published()).find((b) => b.id === id) ?? notFound();
}
export async function generateMetadata(p: Props) {
  const b = await get(p);
  return meta(
    resource(b).href,
    b.seo || b.name + " – " + b.title,
    b.description,
  );
}
export default async function Reader(p: Props) {
  const b = await get(p);
  return (
    <CombinedNotesPage
      title={b.name}
      setName={b.title}
      subjectHref={"/notes/" + b.slug}
      pageUrl={origin + resource(b).href}
      imageSources={b.images}
      storageKey={resource(b).storageKey}
    />
  );
}
