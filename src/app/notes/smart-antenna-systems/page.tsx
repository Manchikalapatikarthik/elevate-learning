import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Smart Antenna Systems Notes";

const description = "Explore handwritten Smart Antenna Systems notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/smart-antenna-systems";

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
      title={"Smart Antenna Systems"}
      description={"Explore handwritten notes and study resources for Smart Antenna Systems."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "5 units combined in one continuous notebook.",
    "href": "/notes/smart-antenna-systems/Notes1",
    "type": "notes",
    "totalPages": 98,
    "previewSrc": "/notes/smart-antenna-systems/unit-1/1-01.jpg",
    "storageKey": "elevit-smart-antenna-systems-combined-notes-page",
    "coverColor": "#4B777F"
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
, ...await additions("smart-antenna-systems")]}
    />
  );
}
