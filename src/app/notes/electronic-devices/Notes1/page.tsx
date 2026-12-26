import type { Metadata } from "next";

import CombinedNotesPage from "../../../components/CombinedNotesPage";


const title = "Electronic Devices – Notes Set 1 Handwritten Notes";

const description = "Read 47 pages of handwritten Electronic Devices notes on ELEVIT with vertical scrolling, zoom and saved reading position.";

const pageUrl = "https://www.elevateorbit.in/notes/electronic-devices/Notes1";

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
  "/notes/electronic-devices/Notes1/1.jpg",
  "/notes/electronic-devices/Notes1/2.jpg",
  "/notes/electronic-devices/Notes1/3.jpg",
  "/notes/electronic-devices/Notes1/4.jpg",
  "/notes/electronic-devices/Notes1/5.jpg",
  "/notes/electronic-devices/Notes1/6.jpg",
  "/notes/electronic-devices/Notes1/7.jpg",
  "/notes/electronic-devices/Notes1/8.jpg",
  "/notes/electronic-devices/Notes1/9.jpg",
  "/notes/electronic-devices/Notes1/10.jpg",
  "/notes/electronic-devices/Notes1/11.jpg",
  "/notes/electronic-devices/Notes1/12.jpg",
  "/notes/electronic-devices/Notes1/13.jpg",
  "/notes/electronic-devices/Notes1/14.jpg",
  "/notes/electronic-devices/Notes1/15.jpg",
  "/notes/electronic-devices/Notes1/16.jpg",
  "/notes/electronic-devices/Notes1/17.jpg",
  "/notes/electronic-devices/Notes1/18.jpg",
  "/notes/electronic-devices/Notes1/19.jpg",
  "/notes/electronic-devices/Notes1/20.jpg",
  "/notes/electronic-devices/Notes1/21.jpg",
  "/notes/electronic-devices/Notes1/22.jpg",
  "/notes/electronic-devices/Notes1/23.jpg",
  "/notes/electronic-devices/Notes1/24.jpg",
  "/notes/electronic-devices/Notes1/25.jpg",
  "/notes/electronic-devices/Notes1/26.jpg",
  "/notes/electronic-devices/Notes1/27.jpg",
  "/notes/electronic-devices/Notes1/28.jpg",
  "/notes/electronic-devices/Notes1/29.jpg",
  "/notes/electronic-devices/Notes1/30.jpg",
  "/notes/electronic-devices/Notes1/31.jpg",
  "/notes/electronic-devices/Notes1/32.jpg",
  "/notes/electronic-devices/Notes1/33.jpg",
  "/notes/electronic-devices/Notes1/34.jpg",
  "/notes/electronic-devices/Notes1/35.jpg",
  "/notes/electronic-devices/Notes1/36.jpg",
  "/notes/electronic-devices/Notes1/37.jpg",
  "/notes/electronic-devices/Notes1/38.jpg",
  "/notes/electronic-devices/Notes1/39.jpg",
  "/notes/electronic-devices/Notes1/40.jpg",
  "/notes/electronic-devices/Notes1/41.jpg",
  "/notes/electronic-devices/Notes1/42.jpg",
  "/notes/electronic-devices/Notes1/43.jpg",
  "/notes/electronic-devices/Notes1/44.jpg",
  "/notes/electronic-devices/Notes1/45.jpg",
  "/notes/electronic-devices/Notes1/46.jpg",
  "/notes/electronic-devices/Notes1/47.jpg"
];

const units: { label: string; startPage: number }[] = [];

export default function ReadingPage() {
  return (
    <CombinedNotesPage
      title={"Electronic Devices"}
      setName={"Notes Set 1"}
      subjectHref={"/notes/electronic-devices"}
      pageUrl={pageUrl}
      imageSources={imageSources}
      storageKey={"elevit-electronic-devices-notes1-page"}
      units={units}
      extraHref={undefined}
    />
  );
}
