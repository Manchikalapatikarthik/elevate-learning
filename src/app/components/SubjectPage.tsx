
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";

import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  FileText,
  Video,
  ClipboardList,
} from "lucide-react";

import Navbar from "./Navbar";

/* ==========================================
   TYPES
========================================== */

type Resource = {
  title: string;
  description?: string;
  href?: string;
  type: "notes" | "questions" | "video" | "assignment";

  // Optional notebook information
  previewSrc?: string;
  totalPages?: number;
  storageKey?: string;
  coverColor?: string;
};

type SubjectPageProps = {
  title: string;
  description?: string;
  resources: Resource[];
};

/* ==========================================
   RESOURCE ICONS AND COLOURS
========================================== */

const resourceIcons = {
  notes: BookOpen,
  questions: FileText,
  video: Video,
  assignment: ClipboardList,
};

const resourceColors = {
  notes: "#AD493A",
  questions: "#3566A2",
  video: "#795F91",
  assignment: "#52745B",
};

/* ==========================================
   SAVED READING POSITION
========================================== */

function subscribeToProgress(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("focus", callback);
  window.addEventListener("pageshow", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("focus", callback);
    window.removeEventListener("pageshow", callback);
  };
}

function useSavedPage(
  storageKey?: string,
  totalPages?: number
) {
  return useSyncExternalStore(
    subscribeToProgress,

    () => {
      if (!storageKey) return 1;

      try {
        const saved = Number(
          localStorage.getItem(storageKey)
        );

        if (!Number.isInteger(saved) || saved < 1) {
          return 1;
        }

        return Math.min(
          saved,
          totalPages ?? saved
        );
      } catch {
        return 1;
      }
    },

    () => 1
  );
}

/* ==========================================
   NOTEBOOK COLLECTION
========================================== */

function NotebookCard({
  subject,
  resource,
  index,
}: {
  subject: string;
  resource: Resource;
  index: number;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const savedPage = useSavedPage(
    resource.storageKey,
    resource.totalPages
  );

  const hasProgress = savedPage > 1;

  const progress = resource.totalPages
    ? Math.round(
        (savedPage / resource.totalPages) * 100
      )
    : 0;

  const coverColor =
    resource.coverColor ?? "#52745B";

  const hasPreview =
    Boolean(resource.previewSrc) && !imageFailed;

  const readingHref = resource.href
    ? hasProgress
      ? `${resource.href}${
          resource.href.includes("?") ? "&" : "?"
        }page=${savedPage}`
      : resource.href
    : undefined;

  return (
    <article className="group grid overflow-hidden border border-pencil bg-ivory md:grid-cols-[1.1fr_1fr]">

      {/* ==========================================
          NOTEBOOK INFORMATION
      ========================================== */}

      <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">

        <p className="elevit-label">
          {String(index + 1).padStart(2, "0")}
          {" / "}
          The notebook collection
        </p>

        <h2 className="mt-5 font-editorial text-4xl font-bold leading-tight tracking-[-0.04em] text-ink sm:text-5xl">
          {resource.title}
        </h2>

        {resource.totalPages && (
          <div className="mt-4 flex items-center gap-2 text-sm text-graphite">

            <BookOpen
              size={17}
              strokeWidth={1.7}
              className="text-terracotta"
              aria-hidden="true"
            />

            {resource.totalPages} handwritten pages

          </div>
        )}

        <p className="mt-5 max-w-md text-sm leading-7 text-graphite sm:text-base">

          {resource.description ??
            "Your study companion for understanding concepts, revising important topics and preparing for examinations."}

        </p>

        {/* SAVED PROGRESS */}

        {hasProgress && resource.totalPages && (

          <div className="mt-7 max-w-sm">

            <div className="mb-2 flex justify-between text-xs text-graphite">

              <span>
                Last visited page
              </span>

              <span className="font-semibold text-terracotta">
                {savedPage} / {resource.totalPages}
              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Reading position"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 overflow-hidden bg-pencil"
            >

              <div
                className="h-full bg-sage"
                style={{
                  width: `${progress}%`,
                }}
              />

            </div>

          </div>

        )}

        {/* READING BUTTON */}

        {readingHref ? (

          <Link
            href={readingHref}
            className="elevit-primary mt-8 w-fit"
          >

            {hasProgress
              ? "Resume reading"
              : "Start reading"}

            <ArrowUpRight
              size={18}
              aria-hidden="true"
              className="elevit-arrow"
            />

          </Link>

        ) : (

          <p className="mt-8 text-sm text-graphite">
            Coming soon
          </p>

        )}

        {resource.storageKey && (

          <p className="mt-4 text-xs leading-6 text-graphite">

            Your reading position is saved in
            this browser when storage is available.

          </p>

        )}

      </div>

      {/* ==========================================
          NOTEBOOK VISUAL
      ========================================== */}

      <div className="relative flex min-h-[320px] items-center justify-center overflow-hidden border-t border-pencil bg-[#EAE4D8] p-6 sm:min-h-[380px] md:border-l md:border-t-0 lg:min-h-[440px]">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(#B8B1A3 0.7px, transparent 0.7px)",
            backgroundSize: "18px 18px",
          }}
        />

        <div className="relative aspect-[1/1.05] w-full max-w-[390px]">

          {/* ACTUAL HANDWRITTEN PAGE */}

          {hasPreview && (

            <div className="absolute right-[3%] top-[9%] h-[80%] w-[53%] rotate-[10deg] border border-[#C8C3B8] bg-white p-1 shadow-[5px_8px_15px_rgba(34,36,31,0.10)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:translate-x-3 motion-safe:group-hover:rotate-[15deg] motion-safe:group-focus-within:translate-x-3">

              <div className="relative h-full w-full">

                <Image
                  src={resource.previewSrc!}
                  alt={`${subject} handwritten notes preview`}
                  fill
                  sizes="(max-width: 768px) 200px, 250px"
                  loading="lazy"
                  className="object-contain"
                  onError={() => setImageFailed(true)}
                />

              </div>

            </div>

          )}

          {/* CUSTOM NOTEBOOK COVER */}

          <div
            className={`absolute top-[10%] flex h-[80%] w-[57%] flex-col overflow-hidden rounded-r-[5px] border border-black/10 text-[#F6F3EA] shadow-[6px_10px_18px_rgba(34,36,31,0.18)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:-rotate-[12deg] motion-safe:group-focus-within:-translate-y-2 ${
              hasPreview
                ? "left-[8%] rotate-[-8deg]"
                : "left-[21%] rotate-[-5deg]"
            }`}
            style={{
              backgroundColor: coverColor,
            }}
          >

            {/* NOTEBOOK SPINE */}

            <div className="absolute inset-y-0 left-0 w-[7%] bg-black/15" />

            <div className="relative m-[9%] flex min-h-0 flex-1 flex-col border border-white/35 p-[9%]">

              <div className="flex items-center justify-between gap-1">

                <span className="font-brand text-[clamp(0.7rem,1.5vw,1rem)] font-bold tracking-tight">
                  ELEVIT.
                </span>

                <span className="text-[9px]">
                  ECE
                </span>

              </div>

              <div className="mt-auto">

                <p className="mb-2 text-[8px] uppercase tracking-[0.16em] opacity-80">
                  Study notebook
                </p>

                <p className="break-words font-editorial text-[clamp(0.95rem,2.3vw,1.8rem)] font-bold leading-[1.12]">

                  {subject}

                </p>

              </div>

              <div
                aria-hidden="true"
                className="my-5 space-y-2 opacity-60"
              >
                <div className="h-px w-full bg-current" />
                <div className="h-px w-[75%] bg-current" />
                <div className="h-px w-[90%] bg-current" />
              </div>

              <div className="mt-auto border-t border-white/30 pt-3">

                <p className="text-[9px] uppercase tracking-widest">

                  Notebook{" "}
                  {String(index + 1).padStart(2, "0")}

                </p>

                {resource.totalPages && (

                  <p className="mt-1 text-[9px] opacity-80">

                    {resource.totalPages} pages

                  </p>

                )}

              </div>

            </div>

          </div>

        </div>

        <div className="absolute bottom-4 right-5 font-technical text-[10px] uppercase tracking-widest text-graphite">

          The Study Desk /{" "}
          {String(index + 1).padStart(2, "0")}

        </div>

      </div>

    </article>
  );
}

/* ==========================================
   SMALL RESOURCE TILES
========================================== */

function ResourceTile({
  resource,
}: {
  resource: Resource;
}) {
  const Icon = resourceIcons[resource.type];

  const color = resourceColors[resource.type];

  const content = (

    <>

      <div className="flex items-start justify-between">

        <Icon
          size={28}
          strokeWidth={1.5}
          style={{ color }}
          aria-hidden="true"
        />

        {resource.href && (

          <ArrowUpRight
            size={20}
            aria-hidden="true"
            className="text-terracotta motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
          />

        )}

      </div>

      <h3 className="mt-6 font-editorial text-xl font-bold leading-tight text-ink">

        {resource.title}

      </h3>

      {resource.description && (

        <p className="mt-2 text-sm leading-6 text-graphite">

          {resource.description}

        </p>

      )}

      <p className="mt-auto pt-5 text-xs text-graphite">

        {resource.href
          ? "Explore resource"
          : "Coming soon"}

      </p>

    </>

  );

  const className =
    "group relative flex min-h-[170px] flex-col border border-pencil bg-ivory p-5 sm:p-6";

  return resource.href ? (

    <Link
      href={resource.href}
      className={`${className} transition-colors hover:border-terracotta`}
    >

      {content}

    </Link>

  ) : (

    <div className={className}>

      {content}

    </div>

  );
}

/* ==========================================
   SUBJECT LANDING PAGE
========================================== */

export default function SubjectPage({
  title,
  description = "Handwritten notes and resources for your engineering studies.",
  resources,
}: SubjectPageProps) {

  const notebooks = resources.filter(
    (resource) => resource.type === "notes"
  );

  const otherResources = resources.filter(
    (resource) => resource.type !== "notes"
  );

  return (

    <main className="elevit-paper flex min-h-screen flex-col">

      <Navbar />

      <div className="mx-auto w-full max-w-[1280px] flex-1 px-5 pb-12 pt-28 sm:px-10 sm:pt-32 lg:px-12">

        {/* BACK TO SUBJECT DIRECTORY */}

        <Link
          href="/notes"
          className="group inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
        >

          <ArrowLeft
            size={17}
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
          />

          All subjects

        </Link>

        {/* ==========================================
            SUBJECT HEADER
        ========================================== */}

        <header className="mb-9 mt-6 sm:mb-12">

          <p className="elevit-label">

            The Study Desk / Engineering resources

          </p>

          <h1 className="mt-3 max-w-5xl font-editorial text-[clamp(2.5rem,5.5vw,4.8rem)] font-bold leading-[1.08] tracking-[-0.05em] text-ink">

            {title}

            <span className="text-terracotta">.</span>

          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-graphite sm:text-base">

            {description}

          </p>

        </header>

        {/* ==========================================
            NOTEBOOKS
        ========================================== */}

        {notebooks.length > 0 && (

          <section
            aria-label="Handwritten notes"
            className="space-y-6"
          >

            {notebooks.map((resource, index) => (

              <NotebookCard
                key={`${resource.title}-${resource.href}`}
                subject={title}
                resource={resource}
                index={index}
              />

            ))}

          </section>

        )}

        {/* ==========================================
            OTHER STUDY RESOURCES
        ========================================== */}

        {otherResources.length > 0 && (

          <section
            aria-labelledby="other-resources"
            className="mt-10 sm:mt-12"
          >

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

              <h2
                id="other-resources"
                className="font-editorial text-2xl font-bold text-ink"
              >

                More study resources.

              </h2>

              <p className="elevit-label">

                The subject library

              </p>

            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {otherResources.map((resource) => (

                <ResourceTile
                  key={`${resource.type}-${resource.title}`}
                  resource={resource}
                />

              ))}

            </div>

          </section>

        )}

      </div>

      {/* ==========================================
          FOOTER
      ========================================== */}

      <footer className="border-t border-pencil">

        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-7 sm:px-10 lg:px-12">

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
