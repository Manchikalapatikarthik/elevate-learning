
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUp,
  BookOpen,
} from "lucide-react";

import Navbar from "./Navbar";
import VerticalNotesReader from "./VerticalNotesReader";

type Unit = {
  label: string;
  startPage: number;
};

type Props = {
  title: string;
  setName: string;
  subjectHref: string;
  pageUrl: string;
  imageSources: string[];
  storageKey: string;
  units?: Unit[];
  extraHref?: string;
};

export default function CombinedNotesPage({
  title,
  setName,
  subjectHref,
  pageUrl,
  imageSources,
  storageKey,
  units = [],
  extraHref,
}: Props) {
  const totalPages = imageSources.length;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LearningResource",

    name: `${title} – ${setName}`,

    description:
      `${totalPages} pages of handwritten engineering notes for ${title}.`,

    url: pageUrl,

    educationalLevel: "Undergraduate",

    learningResourceType: "Handwritten lecture notes",

    inLanguage: "en",

    numberOfPages: totalPages,

    publisher: {
      "@type": "Organization",
      name: "ELEVIT",
      url: "https://elevateorbit.in",
    },
  };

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

      <Navbar />

      {/* PAGE HEADER */}

      <header className="mx-auto w-full max-w-6xl px-5 pb-7 pt-24 sm:px-10 sm:pt-28">

        <Link
          href={subjectHref}
          className="group inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
        >
          <ArrowLeft
            size={17}
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
          />

          Back to {title}

        </Link>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-5 border-b border-pencil pb-6">

          <div>

            <p className="elevit-label">
              The Study Desk / Reading room
            </p>

            <h1 className="mt-3 font-editorial text-[clamp(2rem,5vw,3.5rem)] font-bold leading-tight tracking-[-0.04em] text-ink">

              {title}

              <span className="text-terracotta">
                .
              </span>

            </h1>

            <p className="mt-3 text-sm text-graphite">
              Handwritten notes · {setName}
            </p>

          </div>

          <div className="inline-flex items-center gap-2 text-sm text-graphite">

            <BookOpen
              size={18}
              aria-hidden="true"
              className="text-terracotta"
            />

            {totalPages} pages

            {units.length > 0 && (
              <span>
                · {units.length} units
              </span>
            )}

          </div>

        </div>

      </header>

      {/* ACTUAL READER */}

      <section
        aria-label={`${title} handwritten notes`}
        className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-10"
      >

        <VerticalNotesReader
          title={title}
          setName={setName}
          totalPages={totalPages}
          imageSources={imageSources}
          storageKey={storageKey}
          units={units}
        />

        {extraHref && (
          <div className="mt-6 border border-pencil p-4">

            <p className="text-sm text-graphite">
              The existing Unit 5 resource is not included
              in this combined collection because its scanned
              image directory was not found.
            </p>

            <Link
              href={extraHref}
              className="elevit-link mt-2"
            >
              Open existing Unit 5 page
            </Link>

          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-pencil pt-5">

          <Link
            href={subjectHref}
            className="elevit-link"
          >
            <ArrowLeft size={16} aria-hidden="true" />

            Back to subject

          </Link>

          <a
            href="#top"
            className="elevit-link"
          >
            <ArrowUp size={16} aria-hidden="true" />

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
