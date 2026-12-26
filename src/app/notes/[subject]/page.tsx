import { notFound } from "next/navigation";
import SubjectPage from "../../components/SubjectPage";
import { published } from "@/lib/publishedBooks";
import { resource, meta } from "@/lib/notebooks";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ subject: string }> };
async function get({ params }: Props) {
  const { subject } = await params;
  const sets = (await published()).filter((b) => b.slug === subject);
  if (!sets.length) notFound();
  return sets;
}
export async function generateMetadata(p: Props) {
  const [b] = await get(p);
  return meta("/notes/" + b.slug, b.name + " Handwritten Notes", b.description);
}
export default async function Subject(p: Props) {
  const sets = await get(p);
  return (
    <SubjectPage
      title={sets[0].name}
      description={sets[0].semester + " · Handwritten study notes"}
      resources={sets.map(resource)}
    />
  );
}
