import { additions } from "@/lib/publishedBooks";
export const dynamic = "force-dynamic";
import type { Metadata } from "next";

import SubjectPage from "../../components/SubjectPage";


const title = "Electronic Devices Notes";

const description = "Explore handwritten Electronic Devices notes and engineering study resources on ELEVIT.";

const pageUrl = "https://www.elevateorbit.in/notes/electronic-devices";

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
      title={"Electronic Devices"}
      description={"Explore handwritten notes and study resources for Electronic Devices."}
      resources={[
  {
    "title": "Notes Set 1",
    "description": "Handwritten study notes for concept learning and revision.",
    "href": "/notes/electronic-devices/Notes1",
    "type": "notes",
    "totalPages": 47,
    "previewSrc": "/notes/electronic-devices/Notes1/1.jpg",
    "storageKey": "elevit-electronic-devices-notes1-page",
    "coverColor": "#AD493A"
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
, ...await additions("electronic-devices")]}
    />
  );
}
