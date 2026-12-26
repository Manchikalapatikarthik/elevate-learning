import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Signals and Systems – Notes Set 1 Handwritten Notes";

const description = "Read 48 pages of handwritten Signals and Systems notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/signals-and-systems/Notes1";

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
  "/notes/signals-and-systems/Notes1/1.jpg",
  "/notes/signals-and-systems/Notes1/2.jpg",
  "/notes/signals-and-systems/Notes1/3.jpg",
  "/notes/signals-and-systems/Notes1/4.jpg",
  "/notes/signals-and-systems/Notes1/5.jpg",
  "/notes/signals-and-systems/Notes1/6.jpg",
  "/notes/signals-and-systems/Notes1/7.jpg",
  "/notes/signals-and-systems/Notes1/8.jpg",
  "/notes/signals-and-systems/Notes1/9.jpg",
  "/notes/signals-and-systems/Notes1/10.jpg",
  "/notes/signals-and-systems/Notes1/11.jpg",
  "/notes/signals-and-systems/Notes1/12.jpg",
  "/notes/signals-and-systems/Notes1/13.jpg",
  "/notes/signals-and-systems/Notes1/14.jpg",
  "/notes/signals-and-systems/Notes1/15.jpg",
  "/notes/signals-and-systems/Notes1/16.jpg",
  "/notes/signals-and-systems/Notes1/17.jpg",
  "/notes/signals-and-systems/Notes1/18.jpg",
  "/notes/signals-and-systems/Notes1/19.jpg",
  "/notes/signals-and-systems/Notes1/20.jpg",
  "/notes/signals-and-systems/Notes1/21.jpg",
  "/notes/signals-and-systems/Notes1/22.jpg",
  "/notes/signals-and-systems/Notes1/23.jpg",
  "/notes/signals-and-systems/Notes1/24.jpg",
  "/notes/signals-and-systems/Notes1/25.jpg",
  "/notes/signals-and-systems/Notes1/26.jpg",
  "/notes/signals-and-systems/Notes1/27.jpg",
  "/notes/signals-and-systems/Notes1/28.jpg",
  "/notes/signals-and-systems/Notes1/29.jpg",
  "/notes/signals-and-systems/Notes1/30.jpg",
  "/notes/signals-and-systems/Notes1/31.jpg",
  "/notes/signals-and-systems/Notes1/32.jpg",
  "/notes/signals-and-systems/Notes1/33.jpg",
  "/notes/signals-and-systems/Notes1/34.jpg",
  "/notes/signals-and-systems/Notes1/35.jpg",
  "/notes/signals-and-systems/Notes1/36.jpg",
  "/notes/signals-and-systems/Notes1/37.jpg",
  "/notes/signals-and-systems/Notes1/38.jpg",
  "/notes/signals-and-systems/Notes1/39.jpg",
  "/notes/signals-and-systems/Notes1/40.jpg",
  "/notes/signals-and-systems/Notes1/41.jpg",
  "/notes/signals-and-systems/Notes1/42.jpg",
  "/notes/signals-and-systems/Notes1/43.jpg",
  "/notes/signals-and-systems/Notes1/44.jpg",
  "/notes/signals-and-systems/Notes1/45.jpg",
  "/notes/signals-and-systems/Notes1/46.jpg",
  "/notes/signals-and-systems/Notes1/47.jpg",
  "/notes/signals-and-systems/Notes1/48.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Signals and Systems"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/signals-and-systems"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-signals-and-systems-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
