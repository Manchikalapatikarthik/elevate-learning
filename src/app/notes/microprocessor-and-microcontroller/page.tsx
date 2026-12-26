import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Microprocessor and Microcontroller Notes";

const description = "Explore handwritten Microprocessor and Microcontroller notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/microprocessor-and-microcontroller";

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
      title={"Microprocessor and Microcontroller"}
      description={"Explore handwritten notes and study resources for Microprocessor and Microcontroller."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "Handwritten study notes for concept learning and revision.",
    "href": "/notes/microprocessor-and-microcontroller/Notes1",
    "type": "notes",
    "totalPages": 29,
    "previewSrc": "/notes/microprocessor-and-microcontroller/Notes1/1.jpg",
    "storageKey": "elevit-microprocessor-microcontroller-notes1-page",
    "coverColor": "#555D43"
  },
  {
    "title": "Notes Set 2",
    "description": "Handwritten study notes for concept learning and revision.",
    "href": "/notes/microprocessor-and-microcontroller/Notes2",
    "type": "notes",
    "totalPages": 34,
    "previewSrc": "/notes/microprocessor-and-microcontroller/Notes2/1.jpg",
    "storageKey": "elevit-microprocessor-microcontroller-notes2-page",
    "coverColor": "#555D43"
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
, ...await additions("microprocessor-and-microcontroller")]}
    />
  );
}
