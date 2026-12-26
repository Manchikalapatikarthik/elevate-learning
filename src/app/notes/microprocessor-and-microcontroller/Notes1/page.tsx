import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Microprocessor and Microcontroller – Notes Set 1 Handwritten Notes";

const description = "Read 29 pages of handwritten Microprocessor and Microcontroller notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/microprocessor-and-microcontroller/Notes1";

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
  "/notes/microprocessor-and-microcontroller/Notes1/1.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/2.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/3.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/4.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/5.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/6.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/7.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/8.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/9.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/10.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/11.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/12.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/13.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/14.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/15.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/16.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/17.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/18.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/19.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/20.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/21.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/22.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/23.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/24.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/25.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/26.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/27.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/28.jpg",
  "/notes/microprocessor-and-microcontroller/Notes1/29.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Microprocessor and Microcontroller"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/microprocessor-and-microcontroller"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-microprocessor-microcontroller-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
