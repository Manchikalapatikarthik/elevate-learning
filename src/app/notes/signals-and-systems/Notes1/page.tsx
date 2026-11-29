
import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
} from "lucide-react";

import Navbar from "../../../components/Navbar";
import NotesViewer from "./NotesViewer";

const BASE_URL = "https://elevateorbit.in";

const PAGE_URL =
  `${BASE_URL}/notes/signals-and-systems/Notes1`;

const title =
  "Signals and Systems Handwritten Notes – 48 Pages";

const description =
  "Read 48 pages of Signals and Systems handwritten engineering notes on ELEVIT. Read vertically, adjust zoom and save your reading progress.";

export const metadata: Metadata = {
  title,
  description,

  alternates: {
    canonical: PAGE_URL,
  },

  openGraph: {
    title: `${title} | ELEVIT`,
    description,
    url: PAGE_URL,
    siteName: "ELEVIT",
    type: "article",
  },

  twitter: {
    card: "summary",
    title: `${title} | ELEVIT`,
    description,
  },

  robots: {
    index: true,
    follow: true,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "LearningResource",

  name:
    "Signals and Systems – Handwritten Notes Set 1",

  description,

  url: PAGE_URL,

  educationalLevel: "Undergraduate",

  learningResourceType: "Handwritten lecture notes",

  inLanguage: "en",

  numberOfPages: 48,

  publisher: {
    "@type": "Organization",
    name: "ELEVIT",
    url: BASE_URL,
  },
};

export default function SignalsAndSystemsNotes1() {
  return (
    <main
      id="top"
      className="elevit-paper min-h-screen"
    >

      {/* STRUCTURED DATA */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            structuredData
          ).replace(/</g, "\\u003c"),
        }}
      />

      {/* NAVIGATION */}

      <Navbar />

      {/* COMPACT READER HEADER */}

      <header className="mx-auto w-full max-w-6xl px-5 pb-7 pt-24 sm:px-10 sm:pt-28">

        <Link
          href="/notes/signals-and-systems"
          className="group inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
        >

          <ArrowLeft
            size={17}
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
          />

          Back to Signals and Systems

        </Link>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-pencil pb-6">

          <div>

            <p className="elevit-label">
              The Study Desk / Reading room
            </p>

            <h1 className="mt-3 font-editorial text-[clamp(2rem,5vw,3.5rem)] font-bold leading-tight tracking-[-0.04em] text-ink">

              Signals and Systems

              <span className="text-terracotta">
                .
              </span>

            </h1>

            <p className="mt-3 text-sm text-graphite">
              Handwritten notes · Set 1
            </p>

          </div>

          <div className="inline-flex items-center gap-2 text-sm text-graphite">

            <BookOpen
              size={18}
              className="text-terracotta"
              aria-hidden="true"
            />

            48 pages

          </div>

        </div>

      </header>

      {/* ACTUAL VERTICAL NOTES READER */}

      <section
        aria-label="Signals and Systems handwritten notes"
        className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-10"
      >

        <NotesViewer />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-pencil pt-5">

          <Link
            href="/notes/signals-and-systems"
            className="elevit-link"
          >

            <ArrowLeft
              size={16}
              aria-hidden="true"
            />

            Back to subject

          </Link>

          <a
            href="#top"
            className="elevit-link"
          >

            <ArrowUp
              size={16}
              aria-hidden="true"
            />

            Back to top

          </a>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="border-t border-pencil px-5 py-7">

        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">

          <Link
            href="/"
            className="elevit-brand inline-flex min-h-11 items-center text-2xl text-terracotta"
          >

            ELEVIT.

          </Link>

          <p className="text-xs text-graphite">
            Built by a student, for students.
          </p>

          <p className="text-xs text-graphite">
            Learn. Build. Grow.
          </p>

        </div>

      </footer>

    </main>
  );
}
