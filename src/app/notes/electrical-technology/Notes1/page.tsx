import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Electrical Technology – Notes Set 1 Handwritten Notes";

const description = "Read 42 pages of handwritten Electrical Technology notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/electrical-technology/Notes1";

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
  "/notes/electrical-technology/Notes1/1.jpg",
  "/notes/electrical-technology/Notes1/2.jpg",
  "/notes/electrical-technology/Notes1/3.jpg",
  "/notes/electrical-technology/Notes1/4.jpg",
  "/notes/electrical-technology/Notes1/5.jpg",
  "/notes/electrical-technology/Notes1/6.jpg",
  "/notes/electrical-technology/Notes1/7.jpg",
  "/notes/electrical-technology/Notes1/8.jpg",
  "/notes/electrical-technology/Notes1/9.jpg",
  "/notes/electrical-technology/Notes1/10.jpg",
  "/notes/electrical-technology/Notes1/11.jpg",
  "/notes/electrical-technology/Notes1/12.jpg",
  "/notes/electrical-technology/Notes1/13.jpg",
  "/notes/electrical-technology/Notes1/14.jpg",
  "/notes/electrical-technology/Notes1/15.jpg",
  "/notes/electrical-technology/Notes1/16.jpg",
  "/notes/electrical-technology/Notes1/17.jpg",
  "/notes/electrical-technology/Notes1/19.jpg",
  "/notes/electrical-technology/Notes1/20.jpg",
  "/notes/electrical-technology/Notes1/21.jpg",
  "/notes/electrical-technology/Notes1/22.jpg",
  "/notes/electrical-technology/Notes1/23.jpg",
  "/notes/electrical-technology/Notes1/24.jpg",
  "/notes/electrical-technology/Notes1/25.jpg",
  "/notes/electrical-technology/Notes1/26.jpg",
  "/notes/electrical-technology/Notes1/27.jpg",
  "/notes/electrical-technology/Notes1/28.jpg",
  "/notes/electrical-technology/Notes1/29.jpg",
  "/notes/electrical-technology/Notes1/30.jpg",
  "/notes/electrical-technology/Notes1/31.jpg",
  "/notes/electrical-technology/Notes1/32.jpg",
  "/notes/electrical-technology/Notes1/33.jpg",
  "/notes/electrical-technology/Notes1/34.jpg",
  "/notes/electrical-technology/Notes1/35.jpg",
  "/notes/electrical-technology/Notes1/36.jpg",
  "/notes/electrical-technology/Notes1/37.jpg",
  "/notes/electrical-technology/Notes1/38.jpg",
  "/notes/electrical-technology/Notes1/39.jpg",
  "/notes/electrical-technology/Notes1/40.jpg",
  "/notes/electrical-technology/Notes1/41.jpg",
  "/notes/electrical-technology/Notes1/42.jpg",
  "/notes/electrical-technology/Notes1/43.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Electrical Technology"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/electrical-technology"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-electrical-technology-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
