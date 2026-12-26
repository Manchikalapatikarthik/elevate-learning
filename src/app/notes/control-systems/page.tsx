import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Control Systems Notes";

const description = "Explore handwritten Control Systems notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/control-systems";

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
      title={"Control Systems"}
      description={"Explore handwritten notes and study resources for Control Systems."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "5 units combined in one continuous notebook.",
    "href": "/notes/control-systems/Notes1",
    "type": "notes",
    "totalPages": 94,
    "previewSrc": "/notes/control-systems/unit-1/1.jpg",
    "storageKey": "elevit-control-systems-combined-notes-page",
    "coverColor": "#3566A2"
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
, ...await additions("control-systems")]}
    />
  );
}
