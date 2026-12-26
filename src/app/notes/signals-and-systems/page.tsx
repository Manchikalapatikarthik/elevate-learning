import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Signals and Systems Notes";

const description = "Explore handwritten Signals and Systems notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/signals-and-systems";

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
      title={"Signals and Systems"}
      description={"Explore handwritten notes and study resources for Signals and Systems."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "Handwritten study notes for concept learning and revision.",
    "href": "/notes/signals-and-systems/Notes1",
    "type": "notes",
    "totalPages": 48,
    "previewSrc": "/notes/signals-and-systems/Notes1/1.jpg",
    "storageKey": "elevit-signals-and-systems-notes1-page",
    "coverColor": "#52745B"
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
, ...await additions("signals-and-systems")]}
    />
  );
}
