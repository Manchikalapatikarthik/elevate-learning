import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "CMOS VLSI Design – Notes Set 1 Handwritten Notes";

const description = "Read 140 pages of handwritten CMOS VLSI Design notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/cmos-vlsi-design/Notes1";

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
  "/notes/cmos-vlsi-design/unit-1/1.jpg",
  "/notes/cmos-vlsi-design/unit-1/2.jpg",
  "/notes/cmos-vlsi-design/unit-1/3.jpg",
  "/notes/cmos-vlsi-design/unit-1/4.jpg",
  "/notes/cmos-vlsi-design/unit-1/5.jpg",
  "/notes/cmos-vlsi-design/unit-1/6.jpg",
  "/notes/cmos-vlsi-design/unit-1/7.jpg",
  "/notes/cmos-vlsi-design/unit-1/8.jpg",
  "/notes/cmos-vlsi-design/unit-1/9.jpg",
  "/notes/cmos-vlsi-design/unit-1/10.jpg",
  "/notes/cmos-vlsi-design/unit-1/11.jpg",
  "/notes/cmos-vlsi-design/unit-1/12.jpg",
  "/notes/cmos-vlsi-design/unit-1/13.jpg",
  "/notes/cmos-vlsi-design/unit-1/14.jpg",
  "/notes/cmos-vlsi-design/unit-1/15.jpg",
  "/notes/cmos-vlsi-design/unit-1/16.jpg",
  "/notes/cmos-vlsi-design/unit-1/17.jpg",
  "/notes/cmos-vlsi-design/unit-1/18.jpg",
  "/notes/cmos-vlsi-design/unit-1/19.jpg",
  "/notes/cmos-vlsi-design/unit-1/20.jpg",
  "/notes/cmos-vlsi-design/unit-1/21.jpg",
  "/notes/cmos-vlsi-design/unit-1/22.jpg",
  "/notes/cmos-vlsi-design/unit-1/23.jpg",
  "/notes/cmos-vlsi-design/unit-1/24.jpg",
  "/notes/cmos-vlsi-design/unit-1/25.jpg",
  "/notes/cmos-vlsi-design/unit-1/26.jpg",
  "/notes/cmos-vlsi-design/unit-1/27.jpg",
  "/notes/cmos-vlsi-design/unit-1/28.jpg",
  "/notes/cmos-vlsi-design/unit-1/29.jpg",
  "/notes/cmos-vlsi-design/unit-1/30.jpg",
  "/notes/cmos-vlsi-design/unit-1/31.jpg",
  "/notes/cmos-vlsi-design/unit-1/32.jpg",
  "/notes/cmos-vlsi-design/unit-1/33.jpg",
  "/notes/cmos-vlsi-design/unit-1/34.jpg",
  "/notes/cmos-vlsi-design/unit-1/35.jpg",
  "/notes/cmos-vlsi-design/unit-1/36.jpg",
  "/notes/cmos-vlsi-design/unit-1/37.jpg",
  "/notes/cmos-vlsi-design/unit-1/38.jpg",
  "/notes/cmos-vlsi-design/unit-1/39.jpg",
  "/notes/cmos-vlsi-design/unit-1/40.jpg",
  "/notes/cmos-vlsi-design/unit-1/41.jpg",
  "/notes/cmos-vlsi-design/unit-2/1.jpg",
  "/notes/cmos-vlsi-design/unit-2/2.jpg",
  "/notes/cmos-vlsi-design/unit-2/3.jpg",
  "/notes/cmos-vlsi-design/unit-2/4.jpg",
  "/notes/cmos-vlsi-design/unit-2/5.jpg",
  "/notes/cmos-vlsi-design/unit-2/6.jpg",
  "/notes/cmos-vlsi-design/unit-2/7.jpg",
  "/notes/cmos-vlsi-design/unit-2/8.jpg",
  "/notes/cmos-vlsi-design/unit-2/9.jpg",
  "/notes/cmos-vlsi-design/unit-2/10.jpg",
  "/notes/cmos-vlsi-design/unit-2/11.jpg",
  "/notes/cmos-vlsi-design/unit-2/12.jpg",
  "/notes/cmos-vlsi-design/unit-2/13.jpg",
  "/notes/cmos-vlsi-design/unit-2/14.jpg",
  "/notes/cmos-vlsi-design/unit-2/15.jpg",
  "/notes/cmos-vlsi-design/unit-2/16.jpg",
  "/notes/cmos-vlsi-design/unit-2/17.jpg",
  "/notes/cmos-vlsi-design/unit-2/18.jpg",
  "/notes/cmos-vlsi-design/unit-2/19.jpg",
  "/notes/cmos-vlsi-design/unit-2/20.jpg",
  "/notes/cmos-vlsi-design/unit-2/21.jpg",
  "/notes/cmos-vlsi-design/unit-2/22.jpg",
  "/notes/cmos-vlsi-design/unit-2/23.jpg",
  "/notes/cmos-vlsi-design/unit-2/24.jpg",
  "/notes/cmos-vlsi-design/unit-2/25.jpg",
  "/notes/cmos-vlsi-design/unit-2/26.jpg",
  "/notes/cmos-vlsi-design/unit-2/27.jpg",
  "/notes/cmos-vlsi-design/unit-2/28.jpg",
  "/notes/cmos-vlsi-design/unit-2/29.jpg",
  "/notes/cmos-vlsi-design/unit-2/30.jpg",
  "/notes/cmos-vlsi-design/unit-2/31.jpg",
  "/notes/cmos-vlsi-design/unit-3/1.jpg",
  "/notes/cmos-vlsi-design/unit-3/2.jpg",
  "/notes/cmos-vlsi-design/unit-3/3.jpg",
  "/notes/cmos-vlsi-design/unit-3/4.jpg",
  "/notes/cmos-vlsi-design/unit-3/5.jpg",
  "/notes/cmos-vlsi-design/unit-3/6.jpg",
  "/notes/cmos-vlsi-design/unit-3/7.jpg",
  "/notes/cmos-vlsi-design/unit-3/8.jpg",
  "/notes/cmos-vlsi-design/unit-3/9.jpg",
  "/notes/cmos-vlsi-design/unit-3/10.jpg",
  "/notes/cmos-vlsi-design/unit-3/11.jpg",
  "/notes/cmos-vlsi-design/unit-3/12.jpg",
  "/notes/cmos-vlsi-design/unit-3/13.jpg",
  "/notes/cmos-vlsi-design/unit-3/14.jpg",
  "/notes/cmos-vlsi-design/unit-3/15.jpg",
  "/notes/cmos-vlsi-design/unit-3/16.jpg",
  "/notes/cmos-vlsi-design/unit-3/17.jpg",
  "/notes/cmos-vlsi-design/unit-3/18.jpg",
  "/notes/cmos-vlsi-design/unit-3/19.jpg",
  "/notes/cmos-vlsi-design/unit-3/20.jpg",
  "/notes/cmos-vlsi-design/unit-3/21.jpg",
  "/notes/cmos-vlsi-design/unit-3/22.jpg",
  "/notes/cmos-vlsi-design/unit-3/23.jpg",
  "/notes/cmos-vlsi-design/unit-3/24.jpg",
  "/notes/cmos-vlsi-design/unit-3/25.jpg",
  "/notes/cmos-vlsi-design/unit-3/26.jpg",
  "/notes/cmos-vlsi-design/unit-3/27.jpg",
  "/notes/cmos-vlsi-design/unit-3/28.jpg",
  "/notes/cmos-vlsi-design/unit-3/29.jpg",
  "/notes/cmos-vlsi-design/unit-3/30.jpg",
  "/notes/cmos-vlsi-design/unit-3/31.jpg",
  "/notes/cmos-vlsi-design/unit-3/32.jpg",
  "/notes/cmos-vlsi-design/unit-3/33.jpg",
  "/notes/cmos-vlsi-design/unit-3/34.jpg",
  "/notes/cmos-vlsi-design/unit-3/35.jpg",
  "/notes/cmos-vlsi-design/unit-3/36.jpg",
  "/notes/cmos-vlsi-design/unit-4/1.jpg",
  "/notes/cmos-vlsi-design/unit-4/2.jpg",
  "/notes/cmos-vlsi-design/unit-4/3.jpg",
  "/notes/cmos-vlsi-design/unit-4/4.jpg",
  "/notes/cmos-vlsi-design/unit-4/5.jpg",
  "/notes/cmos-vlsi-design/unit-4/6.jpg",
  "/notes/cmos-vlsi-design/unit-4/7.jpg",
  "/notes/cmos-vlsi-design/unit-4/8.jpg",
  "/notes/cmos-vlsi-design/unit-4/9.jpg",
  "/notes/cmos-vlsi-design/unit-4/10.jpg",
  "/notes/cmos-vlsi-design/unit-4/11.jpg",
  "/notes/cmos-vlsi-design/unit-4/12.jpg",
  "/notes/cmos-vlsi-design/unit-4/13.jpg",
  "/notes/cmos-vlsi-design/unit-4/14.jpg",
  "/notes/cmos-vlsi-design/unit-4/15.jpg",
  "/notes/cmos-vlsi-design/unit-4/16.jpg",
  "/notes/cmos-vlsi-design/unit-4/17.jpg",
  "/notes/cmos-vlsi-design/unit-4/18.jpg",
  "/notes/cmos-vlsi-design/unit-4/19.jpg",
  "/notes/cmos-vlsi-design/unit-4/20.jpg",
  "/notes/cmos-vlsi-design/unit-4/21.jpg",
  "/notes/cmos-vlsi-design/unit-4/22.jpg",
  "/notes/cmos-vlsi-design/unit-4/23.jpg",
  "/notes/cmos-vlsi-design/unit-4/24.jpg",
  "/notes/cmos-vlsi-design/unit-4/25.jpg",
  "/notes/cmos-vlsi-design/unit-4/26.jpg",
  "/notes/cmos-vlsi-design/unit-4/27.jpg",
  "/notes/cmos-vlsi-design/unit-4/28.jpg",
  "/notes/cmos-vlsi-design/unit-4/29.jpg",
  "/notes/cmos-vlsi-design/unit-4/30.jpg",
  "/notes/cmos-vlsi-design/unit-4/31.jpg",
  "/notes/cmos-vlsi-design/unit-4/32.jpg"
];

const units = [
  {
    "label": "Unit 1",
    "startPage": 1
  },
  {
    "label": "Unit 2",
    "startPage": 42
  },
  {
    "label": "Unit 3",
    "startPage": 73
  },
  {
    "label": "Unit 4",
    "startPage": 109
  }
];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"CMOS VLSI Design"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/cmos-vlsi-design"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-cmos-vlsi-design-combined-notes-page"}
      units={units}
      extraHref={"/notes/cmos-vlsi-design/unit-5"}
    />
  );
}
