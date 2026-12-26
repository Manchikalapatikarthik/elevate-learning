import Catalog from "./Catalog";
import { availableBooks } from "@/lib/publishedBooks";
import { mergeCatalog, meta } from "@/lib/notebooks";
export const dynamic = "force-dynamic";
export const metadata = meta(
  "/notes",
  "ECE Handwritten Notes by Subject",
  "Browse handwritten electronics and communication engineering notes by semester, subject and topic. Open a notebook to start revising.",
);
export default async function Notes() {
  return <Catalog notesCatalog={mergeCatalog(await availableBooks())} />;
}
