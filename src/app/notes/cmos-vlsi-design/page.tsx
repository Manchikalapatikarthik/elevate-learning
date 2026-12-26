import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "CMOS VLSI Design Notes";

const description = "Explore handwritten CMOS VLSI Design notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/cmos-vlsi-design";

export const metadata: Metadata = {
  title,
  description,

  alternates: {
    canonical: pageUrl,
  },

  openGraph: {
    title: title + " | ELEVIT",
    description,
    url: pageUrl,
    siteName: "ELEVIT",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: title + " | ELEVIT",
    description,
  },

  robots: {
    index: true,
    follow: true,
  },
};


export default async function SubjectLandingPage() {
  return (
    <SubjectPage
      title={"CMOS VLSI Design"}
      description={"Explore handwritten notes and study resources for CMOS VLSI Design."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "4 units combined in one continuous notebook.",
    "href": "/notes/cmos-vlsi-design/Notes1",
    "type": "notes",
    "totalPages": 140,
    "previewSrc": "/notes/cmos-vlsi-design/unit-1/1.jpg",
    "storageKey": "elevit-cmos-vlsi-design-combined-notes-page",
    "coverColor": "#605478"
  },
  {
    "title": "Previous Year Questions",
    "description": "Revise important examination questions.",
    "type": "questions"
  },
  {
    "title": "Video Lectures",
    "description": "Explore concepts through visual explanations.",
    "type": "video"
  },
  {
    "title": "Assignments",
    "description": "Practise what you have learned.",
    "type": "assignment"
  }
, ...await additions("cmos-vlsi-design")]}
    />
  );
}
