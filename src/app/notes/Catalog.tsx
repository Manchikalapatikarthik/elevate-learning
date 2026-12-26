
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import {
  ArrowUpRight,
  BookOpen,
  Search,
  X,
} from "lucide-react";

import Navbar from "../components/Navbar";

import {
  notesCatalog as original,
  type NoteSubject,
} from "../../lib/notesCatalog";
import Footer from "../components/Footer";

/* ==========================================
   ACTUAL HANDWRITTEN NOTE PREVIEWS
========================================== */

const NOTE_PREVIEWS: Record<string, string> = {
  "/notes/electrical-technology": "/notes/electrical-technology/Notes1/1.jpg",
  "/notes/electronic-devices": "/notes/electronic-devices/Notes1/1.jpg",
  "/notes/chemistry": "/notes/chemistry/Notes1/1.jpg",
  "/notes/electrical-circuits-and-network-analysis": "/notes/electrical-circuits-and-network-analysis/Notes1/1.jpg",
  "/notes/signals-and-systems": "/notes/signals-and-systems/Notes1/1.jpg",
  "/notes/electromagnetic-field-theory": "/notes/electromagnetic-field-theory/Notes1/1.jpg",
  "/notes/analog-integrated-circuits": "/notes/anolog-integrated-circuit/Notes1/1.jpg",
  "/notes/smart-antenna-systems": "/notes/smart-antenna-systems/unit-1/1-01.jpg",
  "/notes/cmos-vlsi-design": "/notes/cmos-vlsi-design/unit-1/1.jpg",
  "/notes/control-systems": "/notes/control-systems/unit-1/1.jpg",
  "/notes/microprocessor-and-microcontroller": "/notes/microprocessor-and-microcontroller/Notes1/1.jpg",
  "/notes/computer-networks": "/notes/computer-networks/unit-1/1.jpg"
};

/* ==========================================
   SUBJECT ACCENT COLOURS
========================================== */

const ACCENTS = [
  "#AD493A",
  "#3566A2",
  "#52745B",
  "#795F91",
  "#85602E",
  "#397B7C",
];



/* ==========================================
   SEARCH NORMALIZATION
========================================== */

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const accentFor = (subject: NoteSubject) =>
  ACCENTS[
    original.findIndex(s=>s.name===subject.name) % ACCENTS.length
  ] ?? ACCENTS[0];

/* ==========================================
   FLOATING SUBJECT PREVIEW
========================================== */

function NotePreview({
  subject,
}: {
  subject: NoteSubject;
}) {
  const src = subject.route
    ? NOTE_PREVIEWS[subject.route] ?? subject.preview
    : undefined;

  const [failed, setFailed] = useState(false);

  const accent = accentFor(subject);

  return (
    <div
      className="animate-paperReveal"
      style={{ color: accent }}
    >
      <p className="elevit-label mb-4">
        Subject preview
      </p>

      {/* ACTUAL HANDWRITTEN NOTES */}

      {src && !failed && (
        <div className="mx-auto mb-7 w-full max-w-[280px] motion-safe:rotate-[-4deg]">
          <div className="relative aspect-[3/4] w-full overflow-hidden border border-pencil bg-ivory shadow-[5px_7px_0_#E5DFD2]">
            <Image
              unoptimized={src.startsWith("https://")} src={src}
              alt={`Handwritten notes preview for ${subject.name}`}
              fill
              sizes="280px"
              className="object-contain"
              loading="lazy"
              onError={() => setFailed(true)}
            />
          </div>
        </div>
      )}

      <p className="font-editorial text-3xl font-bold leading-tight">
        {subject.name}
      </p>

      <p className="mt-3 flex items-center gap-2 text-sm text-graphite">
        {subject.route ? (
          <>
            <BookOpen
              size={16}
              aria-hidden="true"
            />

            Study materials available
          </>
        ) : (
          "Learning materials are currently being prepared."
        )}
      </p>

      {subject.route && (
        <p className="mt-4 text-sm font-semibold">
          Open subject{" "}
          <ArrowUpRight
            size={16}
            className="inline"
            aria-hidden="true"
          />
        </p>
      )}
    </div>
  );
}

/* ==========================================
   NOTES PAGE
========================================== */

export default function NotesPage({notesCatalog}:{notesCatalog:NoteSubject[]}) {
 const AVAILABLE=notesCatalog.filter(s=>s.route);
  const [searchQuery, setSearchQuery] =
    useState("");

  const [availableOnly, setAvailableOnly] =
    useState(false);

  const [hovered, setHovered] =
    useState<NoteSubject | null>(null);

  const [focused, setFocused] =
    useState<NoteSubject | null>(null);

  /* ==========================================
     HOMEPAGE SEARCH INTEGRATION
  ========================================== */

  useEffect(() => {
    const readSearch = () => {
      setSearchQuery(
        new URLSearchParams(
          window.location.search
        ).get("search") ?? ""
      );
    };

    readSearch();

    window.addEventListener(
      "popstate",
      readSearch
    );

    return () =>
      window.removeEventListener(
        "popstate",
        readSearch
      );
  }, []);

  /* ==========================================
     SEARCH AND FILTER SUBJECTS
  ========================================== */

  const filtered = useMemo(() => {
    const query = normalize(searchQuery);

    return notesCatalog.filter((subject) => {
      if (availableOnly && !subject.route) {
        return false;
      }

      if (!query) return true;

      const terms = [
        subject.name,
        subject.semester,
        ...(subject.aliases ?? []),
      ].map(normalize);

      return (
        terms.some((term) =>
          term.includes(query)
        ) ||
        query.split(" ").every((word) =>
          terms.some((term) =>
            term.includes(word)
          )
        )
      );
    });
  }, [searchQuery, availableOnly, notesCatalog]);

  const active = hovered ?? focused;

  const preview =
    active && filtered.includes(active)
      ? active
      : null;

  /* ==========================================
     UPDATE SEARCH
  ========================================== */

  function changeSearch(value: string) {
    setSearchQuery(value);
    setHovered(null);

    const url = new URL(
      window.location.href
    );

    if (value.trim()) {
      url.searchParams.set(
        "search",
        value.trim()
      );
    } else {
      url.searchParams.delete("search");
    }

    window.history.replaceState(
      null,
      "",
      url.pathname +
        url.search +
        url.hash
    );
  }

  /* ==========================================
     RESET FILTERS
  ========================================== */

  function resetFilters() {
    changeSearch("");
    setAvailableOnly(false);
    setHovered(null);
    setFocused(null);
  }

  return (
    <main className="elevit-paper min-h-screen">

      {/* NAVBAR */}

      <Navbar />

      <div className="elevit-container pt-28 sm:pt-32">

        {/* ==========================================
            PAGE HEADER
        ========================================== */}

        <header className="border-b border-pencil pb-8 sm:pb-12">

          <div className="flex flex-wrap justify-between gap-2">

            <p className="elevit-label">
              01 / The Study Desk
            </p>

            <p className="elevit-label">
              ECE / Learning library
            </p>

          </div>

          <h1 className="font-editorial my-4 text-[clamp(4.5rem,14vw,11rem)] font-bold leading-[0.95] tracking-[-0.07em] text-terracotta">
            Notes.
          </h1>

          <div className="flex flex-wrap items-end justify-between gap-5">

            <div>

              <h2 className="font-editorial text-2xl font-bold sm:text-3xl">
                Handwritten knowledge.
                Shared freely.
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite sm:text-base">
                Explore your engineering curriculum,
                access handwritten study notes and
                build a stronger understanding
                of every subject.
              </p>

            </div>

            <p className="elevit-label">
              {notesCatalog.length} subjects
              {" / "}
              {AVAILABLE.length} available
            </p>

          </div>

        </header>

        {/* ==========================================
            SEARCH AND FILTERS
        ========================================== */}

        <section
          aria-label="Subject filters"
          className="grid gap-4 border-b border-pencil py-6 md:grid-cols-[1fr_auto] md:items-end"
        >

          <div>

            <label
              htmlFor="notes-search"
              className="elevit-label mb-2 block"
            >
              Find your subject
            </label>

            <div className="flex min-h-12 items-center gap-3 border border-graphite bg-ivory px-3 focus-within:border-terracotta focus-within:ring-2 focus-within:ring-terracotta">

              <Search
                size={20}
                className="shrink-0 text-graphite"
                aria-hidden="true"
              />

              <input
                id="notes-search"
                type="search"
                value={searchQuery}
                onChange={(event) =>
                  changeSearch(
                    event.target.value
                  )
                }
                placeholder="Search subjects or abbreviations..."
                className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-graphite"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() =>
                    changeSearch("")
                  }
                  aria-label="Clear search"
                  className="flex h-11 w-11 shrink-0 items-center justify-center hover:text-terracotta"
                >
                  <X size={19} />
                </button>
              )}

            </div>

          </div>

          {/* AVAILABLE NOTES FILTER */}

          <div className="flex flex-wrap items-end gap-3">

            <label className="flex min-h-12 cursor-pointer items-center gap-2 text-sm">

              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(event) => {
                  setAvailableOnly(
                    event.target.checked
                  );

                  setHovered(null);
                }}
                className="h-4 w-4 accent-[#AD493A]"
              />

              Available only

            </label>

          </div>

        </section>

        {/* ==========================================
            SUBJECT DIRECTORY
        ========================================== */}

        <section
          aria-labelledby="subject-index"
          className="py-8 sm:py-12"
        >

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <h2
              id="subject-index"
              className="elevit-label"
            >
              Subject index
            </h2>

            <p
              role="status"
              className="text-sm text-graphite"
            >
              {filtered.length}{" "}

              {filtered.length === 1
                ? "subject"
                : "subjects"}

              {searchQuery.trim() && (
                <>
                  {" matching "}
                  “{searchQuery.trim()}”
                </>
              )}

            </p>

          </div>

          {/* NO RESULTS */}

          {filtered.length === 0 ? (

            <div className="border-y border-pencil py-14">

              <h3 className="font-editorial text-3xl font-bold">
                No subjects found.
              </h3>

              <p className="mt-3 text-graphite">
                Try another keyword or
                clear the filters.
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="elevit-primary mt-5"
              >
                Browse all subjects
              </button>

            </div>

          ) : (

            <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(250px,32%)]">

              {/* CONTINUOUS SUBJECT LIST */}

              <div
                onPointerLeave={() =>
                  setHovered(null)
                }
              >

                <ul className="border-t border-pencil">

                  {filtered.map((subject) => {

                    const selected =
                      preview === subject;

                    const accent =
                      accentFor(subject);

                    const row =
                      "group flex min-h-[64px] w-full items-center justify-between gap-3 border-b border-pencil py-4 text-left sm:min-h-[78px]";

                    return (

                      <li
                        key={`${subject.semester}-${subject.name}`}
                        onPointerEnter={(event) => {
                          if (
                            event.pointerType !==
                            "touch"
                          ) {
                            setHovered(subject);
                          }
                        }}
                      >

                        {subject.route ? (

                          /* AVAILABLE SUBJECT */

                          <Link
                            href={subject.route}
                            prefetch={false}
                            className={row}
                            onFocus={() =>
                              setFocused(subject)
                            }
                            onBlur={() =>
                              setFocused(null)
                            }
                          >

                            <span
                              className="font-editorial text-[clamp(1.35rem,3.2vw,2.55rem)] font-bold leading-[1.18] tracking-[-0.035em] motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                              style={{
                                color: selected
                                  ? accent
                                  : undefined,
                              }}
                            >
                              {subject.name}
                            </span>

                            <ArrowUpRight
                              aria-hidden="true"
                              size={23}
                              className="shrink-0 text-terracotta lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100 motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                            />

                          </Link>

                        ) : (

                          /* COMING SOON SUBJECT */

                          <div className={row}>

                            <span className="font-editorial text-[clamp(1.35rem,3.2vw,2.55rem)] font-medium leading-[1.18] tracking-[-0.035em] text-graphite">

                              {subject.name}

                              <span className="sr-only">
                                {" "}
                                (Notes coming soon)
                              </span>

                            </span>

                            <span
                              aria-hidden="true"
                              className="shrink-0 text-right text-[11px] text-graphite lg:opacity-0 lg:group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                            >
                              Coming soon
                            </span>

                          </div>

                        )}

                      </li>

                    );

                  })}

                </ul>

              </div>

              {/* FLOATING HANDWRITTEN PREVIEW */}

              <aside
                aria-hidden="true"
                className="pointer-events-none sticky top-28 hidden self-start px-4 pt-8 lg:block"
              >

                {preview && (

                  <NotePreview
                    key={preview.name}
                    subject={preview}
                  />

                )}

              </aside>

            </div>

          )}

        </section>

        {/* ==========================================
            SEO CONTENT
        ========================================== */}

        <section
          aria-labelledby="study-resources"
          className="border-t border-pencil py-12 sm:py-16"
        >

          <p className="elevit-label mb-3">
            ELEVIT Study Resources
          </p>

          <h2
            id="study-resources"
            className="font-editorial text-3xl font-bold sm:text-4xl"
          >
            Engineering Notes and Study Materials
          </h2>

          <p className="mt-4 max-w-3xl leading-7 text-graphite">
            ELEVIT is a learning platform
            offering engineering notes and
            study materials for students.
            Explore handwritten notes,
            organised subject resources and
            academic learning materials
            designed to support your
            engineering studies and
            exam preparation.
          </p>

          <h3 className="font-editorial mt-8 text-2xl font-bold">
            Electronics and Communication
            Engineering Notes
          </h3>

          <p className="mt-3 max-w-3xl leading-7 text-graphite">

            Find study resources covering{" "}

            {AVAILABLE.map(
              (item) => item.name
            ).join(", ")}.

            Explore ELEVIT to access
            engineering learning resources,
            subject notes and study materials
            in one place.

          </p>

          <h3 className="font-editorial mt-8 text-xl font-bold">
            Browse Available Subject Notes
          </h3>

          <ul className="mt-4 grid gap-x-10 sm:grid-cols-2">

            {AVAILABLE.map((item) => (

              <li key={item.route}>

                <Link
                  href={item.route!}
                  className="group flex min-h-11 items-center justify-between gap-3 border-b border-pencil py-3 text-sm hover:text-terracotta"
                >

                  {item.name} Notes

                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-terracotta motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                    aria-hidden="true"
                  />

                </Link>

              </li>

            ))}

          </ul>

        </section>

        {/* ==========================================
            FOOTER
        ========================================== */}

        <Footer />

      </div>

    </main>
  );
}
