import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Control Systems – Notes Set 1 Handwritten Notes";

const description = "Read 94 pages of handwritten Control Systems notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/control-systems/Notes1";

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
  "/notes/control-systems/unit-1/1.jpg",
  "/notes/control-systems/unit-1/2.jpg",
  "/notes/control-systems/unit-1/3.jpg",
  "/notes/control-systems/unit-1/4.jpg",
  "/notes/control-systems/unit-1/5.jpg",
  "/notes/control-systems/unit-1/6.jpg",
  "/notes/control-systems/unit-1/7.jpg",
  "/notes/control-systems/unit-1/8.jpg",
  "/notes/control-systems/unit-1/9.jpg",
  "/notes/control-systems/unit-1/10.jpg",
  "/notes/control-systems/unit-1/11.jpg",
  "/notes/control-systems/unit-1/12.jpg",
  "/notes/control-systems/unit-1/13.jpg",
  "/notes/control-systems/unit-1/14.jpg",
  "/notes/control-systems/unit-1/15.jpg",
  "/notes/control-systems/unit-1/16.jpg",
  "/notes/control-systems/unit-1/17.jpg",
  "/notes/control-systems/unit-1/18.jpg",
  "/notes/control-systems/unit-1/19.jpg",
  "/notes/control-systems/unit-1/20.jpg",
  "/notes/control-systems/unit-1/21.jpg",
  "/notes/control-systems/unit-1/22.jpg",
  "/notes/control-systems/unit-2/1.jpg",
  "/notes/control-systems/unit-2/2.jpg",
  "/notes/control-systems/unit-2/3.jpg",
  "/notes/control-systems/unit-2/4.jpg",
  "/notes/control-systems/unit-2/5.jpg",
  "/notes/control-systems/unit-2/6.jpg",
  "/notes/control-systems/unit-2/7.jpg",
  "/notes/control-systems/unit-2/8.jpg",
  "/notes/control-systems/unit-2/9.jpg",
  "/notes/control-systems/unit-2/10.jpg",
  "/notes/control-systems/unit-2/11.jpg",
  "/notes/control-systems/unit-2/12.jpg",
  "/notes/control-systems/unit-2/13.jpg",
  "/notes/control-systems/unit-2/14.jpg",
  "/notes/control-systems/unit-2/15.jpg",
  "/notes/control-systems/unit-2/16.jpg",
  "/notes/control-systems/unit-2/17.jpg",
  "/notes/control-systems/unit-2/18.jpg",
  "/notes/control-systems/unit-2/19.jpg",
  "/notes/control-systems/unit-2/20.jpg",
  "/notes/control-systems/unit-2/21.jpg",
  "/notes/control-systems/unit-3/1.jpg",
  "/notes/control-systems/unit-3/2.jpg",
  "/notes/control-systems/unit-3/3.jpg",
  "/notes/control-systems/unit-3/4.jpg",
  "/notes/control-systems/unit-3/5.jpg",
  "/notes/control-systems/unit-3/6.jpg",
  "/notes/control-systems/unit-3/7.jpg",
  "/notes/control-systems/unit-3/8.jpg",
  "/notes/control-systems/unit-3/9.jpg",
  "/notes/control-systems/unit-3/10.jpg",
  "/notes/control-systems/unit-3/11.jpg",
  "/notes/control-systems/unit-3/12.jpg",
  "/notes/control-systems/unit-3/13.jpg",
  "/notes/control-systems/unit-3/14.jpg",
  "/notes/control-systems/unit-3/15.jpg",
  "/notes/control-systems/unit-3/16.jpg",
  "/notes/control-systems/unit-3/17.jpg",
  "/notes/control-systems/unit-3/18.jpg",
  "/notes/control-systems/unit-3/19.jpg",
  "/notes/control-systems/unit-3/20.jpg",
  "/notes/control-systems/unit-4/1.jpg",
  "/notes/control-systems/unit-4/2.jpg",
  "/notes/control-systems/unit-4/3.jpg",
  "/notes/control-systems/unit-4/4.jpg",
  "/notes/control-systems/unit-4/5.jpg",
  "/notes/control-systems/unit-4/6.jpg",
  "/notes/control-systems/unit-4/7.jpg",
  "/notes/control-systems/unit-4/8.jpg",
  "/notes/control-systems/unit-4/9.jpg",
  "/notes/control-systems/unit-4/10.jpg",
  "/notes/control-systems/unit-4/11.jpg",
  "/notes/control-systems/unit-4/12.jpg",
  "/notes/control-systems/unit-4/13.jpg",
  "/notes/control-systems/unit-4/14.jpg",
  "/notes/control-systems/unit-5/1.jpg",
  "/notes/control-systems/unit-5/2.jpg",
  "/notes/control-systems/unit-5/3.jpg",
  "/notes/control-systems/unit-5/4.jpg",
  "/notes/control-systems/unit-5/5.jpg",
  "/notes/control-systems/unit-5/6.jpg",
  "/notes/control-systems/unit-5/7.jpg",
  "/notes/control-systems/unit-5/8.jpg",
  "/notes/control-systems/unit-5/9.jpg",
  "/notes/control-systems/unit-5/10.jpg",
  "/notes/control-systems/unit-5/11.jpg",
  "/notes/control-systems/unit-5/12.jpg",
  "/notes/control-systems/unit-5/13.jpg",
  "/notes/control-systems/unit-5/14.jpg",
  "/notes/control-systems/unit-5/15.jpg",
  "/notes/control-systems/unit-5/16.jpg",
  "/notes/control-systems/unit-5/17.jpg"
];

const units = [
  {
    "label": "Unit 1",
    "startPage": 1
  },
  {
    "label": "Unit 2",
    "startPage": 23
  },
  {
    "label": "Unit 3",
    "startPage": 44
  },
  {
    "label": "Unit 4",
    "startPage": 64
  },
  {
    "label": "Unit 5",
    "startPage": 78
  }
];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Control Systems"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/control-systems"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-control-systems-combined-notes-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
