import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Electrical Technology Notes";

const description = "Explore handwritten Electrical Technology notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/electrical-technology";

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
      title={"Electrical Technology"}
      description={"Explore handwritten notes and study resources for Electrical Technology."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "Handwritten study notes for concept learning and revision.",
    "href": "/notes/electrical-technology/Notes1",
    "type": "notes",
    "totalPages": 42,
    "previewSrc": "/notes/electrical-technology/Notes1/1.jpg",
    "storageKey": "elevit-electrical-technology-notes1-page",
    "coverColor": "#936B38"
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
, ...await additions("electrical-technology")]}
    />
  );
}
