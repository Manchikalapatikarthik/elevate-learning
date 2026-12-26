import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Chemistry – Notes Set 1 Handwritten Notes";

const description = "Read 45 pages of handwritten Chemistry notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/chemistry/Notes1";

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
  "/notes/chemistry/Notes1/1.jpg",
  "/notes/chemistry/Notes1/2.jpg",
  "/notes/chemistry/Notes1/3.jpg",
  "/notes/chemistry/Notes1/4.jpg",
  "/notes/chemistry/Notes1/5.jpg",
  "/notes/chemistry/Notes1/6.jpg",
  "/notes/chemistry/Notes1/7.jpg",
  "/notes/chemistry/Notes1/8.jpg",
  "/notes/chemistry/Notes1/9.jpg",
  "/notes/chemistry/Notes1/10.jpg",
  "/notes/chemistry/Notes1/11.jpg",
  "/notes/chemistry/Notes1/12.jpg",
  "/notes/chemistry/Notes1/13.jpg",
  "/notes/chemistry/Notes1/14.jpg",
  "/notes/chemistry/Notes1/15.jpg",
  "/notes/chemistry/Notes1/16.jpg",
  "/notes/chemistry/Notes1/17.jpg",
  "/notes/chemistry/Notes1/18.jpg",
  "/notes/chemistry/Notes1/19.jpg",
  "/notes/chemistry/Notes1/20.jpg",
  "/notes/chemistry/Notes1/21.jpg",
  "/notes/chemistry/Notes1/22.jpg",
  "/notes/chemistry/Notes1/23.jpg",
  "/notes/chemistry/Notes1/24.jpg",
  "/notes/chemistry/Notes1/25.jpg",
  "/notes/chemistry/Notes1/26.jpg",
  "/notes/chemistry/Notes1/27.jpg",
  "/notes/chemistry/Notes1/28.jpg",
  "/notes/chemistry/Notes1/29.jpg",
  "/notes/chemistry/Notes1/30.jpg",
  "/notes/chemistry/Notes1/31.jpg",
  "/notes/chemistry/Notes1/32.jpg",
  "/notes/chemistry/Notes1/33.jpg",
  "/notes/chemistry/Notes1/34.jpg",
  "/notes/chemistry/Notes1/35.jpg",
  "/notes/chemistry/Notes1/36.jpg",
  "/notes/chemistry/Notes1/37.jpg",
  "/notes/chemistry/Notes1/38.jpg",
  "/notes/chemistry/Notes1/39.jpg",
  "/notes/chemistry/Notes1/40.jpg",
  "/notes/chemistry/Notes1/41.jpg",
  "/notes/chemistry/Notes1/42.jpg",
  "/notes/chemistry/Notes1/43.jpg",
  "/notes/chemistry/Notes1/44.jpg",
  "/notes/chemistry/Notes1/45.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Chemistry"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/chemistry"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-chemistry-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
