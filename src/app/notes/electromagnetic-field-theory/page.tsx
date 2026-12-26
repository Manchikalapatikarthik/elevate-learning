import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Electromagnetic Field Theory Notes";

const description = "Explore handwritten Electromagnetic Field Theory notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/electromagnetic-field-theory";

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
      title={"Electromagnetic Field Theory"}
      description={"Explore handwritten notes and study resources for Electromagnetic Field Theory."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "Handwritten study notes for concept learning and revision.",
    "href": "/notes/electromagnetic-field-theory/Notes1",
    "type": "notes",
    "totalPages": 30,
    "previewSrc": "/notes/electromagnetic-field-theory/Notes1/1.jpg",
    "storageKey": "elevit-electromagnetic-field-theory-notes1-page",
    "coverColor": "#795F91"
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
, ...await additions("electromagnetic-field-theory")]}
    />
  );
}
