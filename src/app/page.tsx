import Home from "./home/Home";
import { availableBooks } from "@/lib/publishedBooks";
import { mergeCatalog } from "@/lib/notebooks";
export const dynamic = "force-dynamic";

export const metadata = {
  alternates: { canonical: "https://www.elevateorbit.in/" },
  title: "ELEVIT | Learn. Build. Grow.",
  description:
    "ELEVIT is a student learning and innovation platform for notes, projects, research and technology.",
};

export default async function Page() {
  return <Home notesCatalog={mergeCatalog(await availableBooks())} />;
}
