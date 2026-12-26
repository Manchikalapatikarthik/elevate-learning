import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Electrical Circuits and Network Analysis – Notes Set 1 Handwritten Notes";

const description = "Read 45 pages of handwritten Electrical Circuits and Network Analysis notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/electrical-circuits-and-network-analysis/Notes1";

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
  "/notes/electrical-circuits-and-network-analysis/Notes1/1.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/2.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/3.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/4.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/5.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/6.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/7.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/8.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/9.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/10.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/11.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/12.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/13.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/14.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/15.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/16.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/17.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/18.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/19.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/20.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/21.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/22.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/23.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/24.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/25.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/26.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/27.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/28.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/29.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/30.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/31.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/32.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/33.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/34.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/35.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/36.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/37.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/38.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/39.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/40.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/41.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/42.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/43.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/44.jpg",
  "/notes/electrical-circuits-and-network-analysis/Notes1/45.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Electrical Circuits and Network Analysis"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/electrical-circuits-and-network-analysis"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-electrical-circuits-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
