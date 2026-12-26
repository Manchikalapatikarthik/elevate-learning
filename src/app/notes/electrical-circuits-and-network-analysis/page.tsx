import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Electrical Circuits and Network Analysis Notes";

const description = "Explore handwritten Electrical Circuits and Network Analysis notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/electrical-circuits-and-network-analysis";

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
      title={"Electrical Circuits and Network Analysis"}
      description={"Explore handwritten notes and study resources for Electrical Circuits and Network Analysis."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "Handwritten study notes for concept learning and revision.",
    "href": "/notes/electrical-circuits-and-network-analysis/Notes1",
    "type": "notes",
    "totalPages": 45,
    "previewSrc": "/notes/electrical-circuits-and-network-analysis/Notes1/1.jpg",
    "storageKey": "elevit-electrical-circuits-notes1-page",
    "coverColor": "#465B82"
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
, ...await additions("electrical-circuits-and-network-analysis")]}
    />
  );
}
