import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Analog Integrated Circuits – Notes Set 1 Handwritten Notes";

const description = "Read 64 pages of handwritten Analog Integrated Circuits notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/analog-integrated-circuits/Notes1";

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
  "/notes/anolog-integrated-circuit/Notes1/1.jpg",
  "/notes/anolog-integrated-circuit/Notes1/2.jpg",
  "/notes/anolog-integrated-circuit/Notes1/3.jpg",
  "/notes/anolog-integrated-circuit/Notes1/4.jpg",
  "/notes/anolog-integrated-circuit/Notes1/5.jpg",
  "/notes/anolog-integrated-circuit/Notes1/6.jpg",
  "/notes/anolog-integrated-circuit/Notes1/7.jpg",
  "/notes/anolog-integrated-circuit/Notes1/8.jpg",
  "/notes/anolog-integrated-circuit/Notes1/9.jpg",
  "/notes/anolog-integrated-circuit/Notes1/10.jpg",
  "/notes/anolog-integrated-circuit/Notes1/11.jpg",
  "/notes/anolog-integrated-circuit/Notes1/12.jpg",
  "/notes/anolog-integrated-circuit/Notes1/13.jpg",
  "/notes/anolog-integrated-circuit/Notes1/14.jpg",
  "/notes/anolog-integrated-circuit/Notes1/15.jpg",
  "/notes/anolog-integrated-circuit/Notes1/16.jpg",
  "/notes/anolog-integrated-circuit/Notes1/17.jpg",
  "/notes/anolog-integrated-circuit/Notes1/18.jpg",
  "/notes/anolog-integrated-circuit/Notes1/19.jpg",
  "/notes/anolog-integrated-circuit/Notes1/20.jpg",
  "/notes/anolog-integrated-circuit/Notes1/21.jpg",
  "/notes/anolog-integrated-circuit/Notes1/22.jpg",
  "/notes/anolog-integrated-circuit/Notes1/23.jpg",
  "/notes/anolog-integrated-circuit/Notes1/24.jpg",
  "/notes/anolog-integrated-circuit/Notes1/25.jpg",
  "/notes/anolog-integrated-circuit/Notes1/26.jpg",
  "/notes/anolog-integrated-circuit/Notes1/27.jpg",
  "/notes/anolog-integrated-circuit/Notes1/28.jpg",
  "/notes/anolog-integrated-circuit/Notes1/29.jpg",
  "/notes/anolog-integrated-circuit/Notes1/30.jpg",
  "/notes/anolog-integrated-circuit/Notes1/31.jpg",
  "/notes/anolog-integrated-circuit/Notes1/32.jpg",
  "/notes/anolog-integrated-circuit/Notes1/33.jpg",
  "/notes/anolog-integrated-circuit/Notes1/34.jpg",
  "/notes/anolog-integrated-circuit/Notes1/35.jpg",
  "/notes/anolog-integrated-circuit/Notes1/36.jpg",
  "/notes/anolog-integrated-circuit/Notes1/37.jpg",
  "/notes/anolog-integrated-circuit/Notes1/38.jpg",
  "/notes/anolog-integrated-circuit/Notes1/39.jpg",
  "/notes/anolog-integrated-circuit/Notes1/40.jpg",
  "/notes/anolog-integrated-circuit/Notes1/41.jpg",
  "/notes/anolog-integrated-circuit/Notes1/42.jpg",
  "/notes/anolog-integrated-circuit/Notes1/43.jpg",
  "/notes/anolog-integrated-circuit/Notes1/44.jpg",
  "/notes/anolog-integrated-circuit/Notes1/45.jpg",
  "/notes/anolog-integrated-circuit/Notes1/46.jpg",
  "/notes/anolog-integrated-circuit/Notes1/47.jpg",
  "/notes/anolog-integrated-circuit/Notes1/48.jpg",
  "/notes/anolog-integrated-circuit/Notes1/49.jpg",
  "/notes/anolog-integrated-circuit/Notes1/50.jpg",
  "/notes/anolog-integrated-circuit/Notes1/51.jpg",
  "/notes/anolog-integrated-circuit/Notes1/52.jpg",
  "/notes/anolog-integrated-circuit/Notes1/53.jpg",
  "/notes/anolog-integrated-circuit/Notes1/54.jpg",
  "/notes/anolog-integrated-circuit/Notes1/55.jpg",
  "/notes/anolog-integrated-circuit/Notes1/56.jpg",
  "/notes/anolog-integrated-circuit/Notes1/57.jpg",
  "/notes/anolog-integrated-circuit/Notes1/58.jpg",
  "/notes/anolog-integrated-circuit/Notes1/59.jpg",
  "/notes/anolog-integrated-circuit/Notes1/60.jpg",
  "/notes/anolog-integrated-circuit/Notes1/61.jpg",
  "/notes/anolog-integrated-circuit/Notes1/62.jpg",
  "/notes/anolog-integrated-circuit/Notes1/63.jpg",
  "/notes/anolog-integrated-circuit/Notes1/64.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Analog Integrated Circuits"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/analog-integrated-circuits"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-analog-integrated-circuits-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
