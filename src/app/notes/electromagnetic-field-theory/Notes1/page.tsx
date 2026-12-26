import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Electromagnetic Field Theory – Notes Set 1 Handwritten Notes";

const description = "Read 30 pages of handwritten Electromagnetic Field Theory notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/electromagnetic-field-theory/Notes1";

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
    type: "article",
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


const imageSources = [
  "/notes/electromagnetic-field-theory/Notes1/1.jpg",
  "/notes/electromagnetic-field-theory/Notes1/2.jpg",
  "/notes/electromagnetic-field-theory/Notes1/3.jpg",
  "/notes/electromagnetic-field-theory/Notes1/4.jpg",
  "/notes/electromagnetic-field-theory/Notes1/5.jpg",
  "/notes/electromagnetic-field-theory/Notes1/6.jpg",
  "/notes/electromagnetic-field-theory/Notes1/7.jpg",
  "/notes/electromagnetic-field-theory/Notes1/8.jpg",
  "/notes/electromagnetic-field-theory/Notes1/9.jpg",
  "/notes/electromagnetic-field-theory/Notes1/10.jpg",
  "/notes/electromagnetic-field-theory/Notes1/11.jpg",
  "/notes/electromagnetic-field-theory/Notes1/12.jpg",
  "/notes/electromagnetic-field-theory/Notes1/13.jpg",
  "/notes/electromagnetic-field-theory/Notes1/14.jpg",
  "/notes/electromagnetic-field-theory/Notes1/15.jpg",
  "/notes/electromagnetic-field-theory/Notes1/16.jpg",
  "/notes/electromagnetic-field-theory/Notes1/17.jpg",
  "/notes/electromagnetic-field-theory/Notes1/18.jpg",
  "/notes/electromagnetic-field-theory/Notes1/19.jpg",
  "/notes/electromagnetic-field-theory/Notes1/20.jpg",
  "/notes/electromagnetic-field-theory/Notes1/21.jpg",
  "/notes/electromagnetic-field-theory/Notes1/22.jpg",
  "/notes/electromagnetic-field-theory/Notes1/23.jpg",
  "/notes/electromagnetic-field-theory/Notes1/24.jpg",
  "/notes/electromagnetic-field-theory/Notes1/25.jpg",
  "/notes/electromagnetic-field-theory/Notes1/26.jpg",
  "/notes/electromagnetic-field-theory/Notes1/27.jpg",
  "/notes/electromagnetic-field-theory/Notes1/28.jpg",
  "/notes/electromagnetic-field-theory/Notes1/29.jpg",
  "/notes/electromagnetic-field-theory/Notes1/30.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Electromagnetic Field Theory"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/electromagnetic-field-theory"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-electromagnetic-field-theory-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
