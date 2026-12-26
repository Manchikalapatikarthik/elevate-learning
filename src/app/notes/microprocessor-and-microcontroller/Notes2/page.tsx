import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Microprocessor and Microcontroller – Notes Set 2 Handwritten Notes";

const description = "Read 34 pages of handwritten Microprocessor and Microcontroller notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/microprocessor-and-microcontroller/Notes2";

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
  "/notes/microprocessor-and-microcontroller/Notes2/1.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/2.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/3.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/4.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/5.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/6.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/7.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/8.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/9.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/10.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/11.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/12.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/13.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/14.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/15.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/16.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/17.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/18.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/19.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/20.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/21.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/22.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/23.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/24.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/25.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/26.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/27.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/28.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/29.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/30.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/31.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/32.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/33.jpg",
  "/notes/microprocessor-and-microcontroller/Notes2/34.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Microprocessor and Microcontroller"}
      setName={"Notes Set 2"}
      subjectHref={"/notes/microprocessor-and-microcontroller"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-microprocessor-microcontroller-notes2-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
