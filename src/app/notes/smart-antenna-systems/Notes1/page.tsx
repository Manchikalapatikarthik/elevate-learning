import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Smart Antenna Systems – Notes Set 1 Handwritten Notes";

const description = "Read 98 pages of handwritten Smart Antenna Systems notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/smart-antenna-systems/Notes1";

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
  "/notes/smart-antenna-systems/unit-1/1-01.jpg",
  "/notes/smart-antenna-systems/unit-1/1-02.jpg",
  "/notes/smart-antenna-systems/unit-1/1-03.jpg",
  "/notes/smart-antenna-systems/unit-1/1-04.jpg",
  "/notes/smart-antenna-systems/unit-1/1-05.jpg",
  "/notes/smart-antenna-systems/unit-1/1-06.jpg",
  "/notes/smart-antenna-systems/unit-1/1-07.jpg",
  "/notes/smart-antenna-systems/unit-1/1-08.jpg",
  "/notes/smart-antenna-systems/unit-1/1-09.jpg",
  "/notes/smart-antenna-systems/unit-1/1-10.jpg",
  "/notes/smart-antenna-systems/unit-1/1-11.jpg",
  "/notes/smart-antenna-systems/unit-1/1-12.jpg",
  "/notes/smart-antenna-systems/unit-1/1-13.jpg",
  "/notes/smart-antenna-systems/unit-1/1-14.jpg",
  "/notes/smart-antenna-systems/unit-1/1-15.jpg",
  "/notes/smart-antenna-systems/unit-1/1-16.jpg",
  "/notes/smart-antenna-systems/unit-1/1-17.jpg",
  "/notes/smart-antenna-systems/unit-1/1-18.jpg",
  "/notes/smart-antenna-systems/unit-1/1-19.jpg",
  "/notes/smart-antenna-systems/unit-1/1-20.jpg",
  "/notes/smart-antenna-systems/unit-1/1-21.jpg",
  "/notes/smart-antenna-systems/unit-1/1-22.jpg",
  "/notes/smart-antenna-systems/unit-1/1-23.jpg",
  "/notes/smart-antenna-systems/unit-2/2-01.jpg",
  "/notes/smart-antenna-systems/unit-2/2-02.jpg",
  "/notes/smart-antenna-systems/unit-2/2-03.jpg",
  "/notes/smart-antenna-systems/unit-2/2-04.jpg",
  "/notes/smart-antenna-systems/unit-2/2-05.jpg",
  "/notes/smart-antenna-systems/unit-2/2-06.jpg",
  "/notes/smart-antenna-systems/unit-2/2-07.jpg",
  "/notes/smart-antenna-systems/unit-2/2-08.jpg",
  "/notes/smart-antenna-systems/unit-2/2-09.jpg",
  "/notes/smart-antenna-systems/unit-2/2-10.jpg",
  "/notes/smart-antenna-systems/unit-2/2-11.jpg",
  "/notes/smart-antenna-systems/unit-2/2-12.jpg",
  "/notes/smart-antenna-systems/unit-3/3-01.jpg",
  "/notes/smart-antenna-systems/unit-3/3-02.jpg",
  "/notes/smart-antenna-systems/unit-3/3-03.jpg",
  "/notes/smart-antenna-systems/unit-3/3-04.jpg",
  "/notes/smart-antenna-systems/unit-3/3-05.jpg",
  "/notes/smart-antenna-systems/unit-3/3-06.jpg",
  "/notes/smart-antenna-systems/unit-3/3-07.jpg",
  "/notes/smart-antenna-systems/unit-3/3-08.jpg",
  "/notes/smart-antenna-systems/unit-3/3-09.jpg",
  "/notes/smart-antenna-systems/unit-3/3-10.jpg",
  "/notes/smart-antenna-systems/unit-3/3-11.jpg",
  "/notes/smart-antenna-systems/unit-3/3-12.jpg",
  "/notes/smart-antenna-systems/unit-3/3-13.jpg",
  "/notes/smart-antenna-systems/unit-3/3-14.jpg",
  "/notes/smart-antenna-systems/unit-3/3-15.jpg",
  "/notes/smart-antenna-systems/unit-3/3-16.jpg",
  "/notes/smart-antenna-systems/unit-3/3-17.jpg",
  "/notes/smart-antenna-systems/unit-3/3-18.jpg",
  "/notes/smart-antenna-systems/unit-3/3-19.jpg",
  "/notes/smart-antenna-systems/unit-3/3-20.jpg",
  "/notes/smart-antenna-systems/unit-3/3-21.jpg",
  "/notes/smart-antenna-systems/unit-3/3-22.jpg",
  "/notes/smart-antenna-systems/unit-4/4-01.jpg",
  "/notes/smart-antenna-systems/unit-4/4-02.jpg",
  "/notes/smart-antenna-systems/unit-4/4-03.jpg",
  "/notes/smart-antenna-systems/unit-4/4-04.jpg",
  "/notes/smart-antenna-systems/unit-4/4-05.jpg",
  "/notes/smart-antenna-systems/unit-4/4-06.jpg",
  "/notes/smart-antenna-systems/unit-4/4-07.jpg",
  "/notes/smart-antenna-systems/unit-4/4-08.jpg",
  "/notes/smart-antenna-systems/unit-4/4-09.jpg",
  "/notes/smart-antenna-systems/unit-4/4-10.jpg",
  "/notes/smart-antenna-systems/unit-4/4-11.jpg",
  "/notes/smart-antenna-systems/unit-4/4-12.jpg",
  "/notes/smart-antenna-systems/unit-4/4-13.jpg",
  "/notes/smart-antenna-systems/unit-4/4-14.jpg",
  "/notes/smart-antenna-systems/unit-4/4-15.jpg",
  "/notes/smart-antenna-systems/unit-4/4-16.jpg",
  "/notes/smart-antenna-systems/unit-4/4-17.jpg",
  "/notes/smart-antenna-systems/unit-4/4-18.jpg",
  "/notes/smart-antenna-systems/unit-4/4-19.jpg",
  "/notes/smart-antenna-systems/unit-4/4-20.jpg",
  "/notes/smart-antenna-systems/unit-4/4-21.jpg",
  "/notes/smart-antenna-systems/unit-4/4-22.jpg",
  "/notes/smart-antenna-systems/unit-4/4-23.jpg",
  "/notes/smart-antenna-systems/unit-4/4-24.jpg",
  "/notes/smart-antenna-systems/unit-4/4-25.jpg",
  "/notes/smart-antenna-systems/unit-4/4-26.jpg",
  "/notes/smart-antenna-systems/unit-4/4-27.jpg",
  "/notes/smart-antenna-systems/unit-5/5-01.jpg",
  "/notes/smart-antenna-systems/unit-5/5-02.jpg",
  "/notes/smart-antenna-systems/unit-5/5-03.jpg",
  "/notes/smart-antenna-systems/unit-5/5-04.jpg",
  "/notes/smart-antenna-systems/unit-5/5-05.jpg",
  "/notes/smart-antenna-systems/unit-5/5-06.jpg",
  "/notes/smart-antenna-systems/unit-5/5-07.jpg",
  "/notes/smart-antenna-systems/unit-5/5-08.jpg",
  "/notes/smart-antenna-systems/unit-5/5-09.jpg",
  "/notes/smart-antenna-systems/unit-5/5-10.jpg",
  "/notes/smart-antenna-systems/unit-5/5-11.jpg",
  "/notes/smart-antenna-systems/unit-5/5-12.jpg",
  "/notes/smart-antenna-systems/unit-5/5-13.jpg",
  "/notes/smart-antenna-systems/unit-5/5-14.jpg"
];

const units = [
  {
    "label": "Unit 1",
    "startPage": 1
  },
  {
    "label": "Unit 2",
    "startPage": 24
  },
  {
    "label": "Unit 3",
    "startPage": 36
  },
  {
    "label": "Unit 4",
    "startPage": 58
  },
  {
    "label": "Unit 5",
    "startPage": 85
  }
];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Smart Antenna Systems"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/smart-antenna-systems"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-smart-antenna-systems-combined-notes-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
