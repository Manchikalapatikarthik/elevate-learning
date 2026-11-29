
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowUp,
  Check,
  Link2,
  List,
} from "lucide-react";

import styles from "./ArticleReading.module.css";
import { renderTechnicalContent } from "../../lib/journalTechnical";

type Heading = {
  id: string;
  text: string;
  level: number;
};

type Props = {
  contentHtml: string;
};

export default function ArticleReading({
  contentHtml,
}: Props) {
  const articleRef =
    useRef<HTMLDivElement>(null);

  const [headings, setHeadings] =
    useState<Heading[]>([]);

  const [activeHeading, setActiveHeading] =
    useState("");

  const [progress, setProgress] =
    useState(0);

  const [copyStatus, setCopyStatus] =
    useState<"idle" | "copied" | "failed">("idle");

  /* ==========================================
     TABLE OF CONTENTS AND READING PROGRESS
  ========================================== */

  useEffect(() => {
    const article = articleRef.current;

    if (!article) return;

    renderTechnicalContent(article);

    const elements = Array.from(
      article.querySelectorAll<HTMLElement>(
        "h1[id], h2[id], h3[id]"
      )
    );

    const items = elements
      .map((element) => ({
        id: element.id,

        text:
          element.textContent?.trim() ?? "",

        level: Number(
          element.tagName.substring(1)
        ),
      }))
      .filter((item) => item.text.length > 0);

    let frame: number | null = null;

    function updateReadingPosition() {
      frame = null;

      if (!article) return;

      const rect =
        article.getBoundingClientRect();

      const viewport = window.innerHeight;

      const readingDistance = Math.max(
        rect.height - viewport + 150,
        1
      );

      const value = Math.min(
        100,
        Math.max(
          0,
          ((150 - rect.top) /
            readingDistance) * 100
        )
      );

      setProgress(Math.round(value));

      let current = "";

      for (const element of elements) {
        if (
          element.getBoundingClientRect().top <=
          180
        ) {
          current = element.id;
        } else {
          break;
        }
      }

      setActiveHeading(
        current || elements[0]?.id || ""
      );
    }

    function scheduleUpdate() {
      if (frame !== null) return;

      frame = requestAnimationFrame(
        updateReadingPosition
      );
    }

    const initialFrame =
      requestAnimationFrame(() => {
        setHeadings(items);
        scheduleUpdate();
      });

    window.addEventListener(
      "scroll",
      scheduleUpdate,
      { passive: true }
    );

    window.addEventListener(
      "resize",
      scheduleUpdate
    );

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleUpdate)
        : null;

    observer?.observe(article);

    return () => {
      cancelAnimationFrame(initialFrame);

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }

      observer?.disconnect();

      window.removeEventListener(
        "scroll",
        scheduleUpdate
      );

      window.removeEventListener(
        "resize",
        scheduleUpdate
      );
    };
  }, [contentHtml]);

  /* ==========================================
     COPY ARTICLE LINK
  ========================================== */

  async function copyLink() {
    try {
      const url = new URL(
        window.location.href
      );

      url.hash = "";

      await navigator.clipboard.writeText(
        url.toString()
      );

      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  /* ==========================================
     TABLE OF CONTENTS LINKS
  ========================================== */

  function renderContents() {
    return (
      <ul className="space-y-1">

        {headings.map((heading) => (

          <li key={heading.id}>

            <a
              href={`#${heading.id}`}
              aria-current={
                activeHeading === heading.id
                  ? "location"
                  : undefined
              }
              className={`block min-h-11 border-l-2 py-3 pr-2 text-sm leading-relaxed transition-colors ${
                heading.level === 3
                  ? "pl-6"
                  : "pl-3"
              } ${
                activeHeading === heading.id
                  ? "border-terracotta bg-desk-accent-fill/[0.045] font-medium text-terracotta"
                  : "border-transparent text-graphite hover:border-pencil hover:text-ink"
              }`}
            >

              {heading.text}

            </a>

          </li>

        ))}

      </ul>
    );
  }

  function renderCopyButton() {
    return (
      <div>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
        >

          {copyStatus === "copied" ? (
            <Check
              size={17}
              className="text-sage"
              aria-hidden="true"
            />
          ) : (
            <Link2
              size={17}
              aria-hidden="true"
            />
          )}

          {copyStatus === "copied"
            ? "Link copied"
            : "Copy article link"}

        </button>

        {copyStatus === "failed" && (
          <p
            role="status"
            className="mt-2 text-xs leading-6 text-graphite"
          >
            Unable to copy automatically.
            Copy the address from your browser.
          </p>
        )}

        <span
          className="sr-only"
          aria-live="polite"
        >
          {copyStatus === "copied"
            ? "Article link copied."
            : ""}
        </span>
      </div>
    );
  }

  return (
    <section
      aria-label="Article reading area"
      className="mx-auto w-full max-w-[1280px] px-5 pb-16 sm:px-10"
    >

      {/* FIXED READING PROGRESS BAR */}

      <div
        role="progressbar"
        aria-label="Article reading progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]"
      >

        <div
          className="h-full bg-desk-accent-fill motion-safe:transition-[width]"
          style={{
            width: `${progress}%`,
          }}
        />

      </div>

      {/* MOBILE TABLE OF CONTENTS */}

      <div className="mb-8 border-y border-pencil py-3 lg:hidden">

        {headings.length > 0 && (

          <details>

            <summary className="flex min-h-11 cursor-pointer items-center gap-3 font-medium text-ink">

              <List
                size={18}
                className="text-terracotta"
                aria-hidden="true"
              />

              In this article

            </summary>

            <nav
              aria-label="Article contents"
              className="py-3"
            >

              {renderContents()}

            </nav>

          </details>

        )}

        {renderCopyButton()}

      </div>

      {/* DESKTOP READING LAYOUT */}

      <div className="grid min-w-0 gap-10 lg:grid-cols-[220px_minmax(0,760px)] lg:justify-center lg:gap-14 xl:gap-20">

        {/* STICKY SIDEBAR */}

        <aside className="hidden lg:block">

          <div className="sticky top-28">

            {headings.length > 0 && (

              <nav
                aria-label="Article contents"
                className="max-h-[55vh] overflow-y-auto pr-2"
              >

                <p className="mb-5 elevit-label">

                  In this article

                </p>

                {renderContents()}

              </nav>

            )}

            {/* READING POSITION */}

            <div className="mt-7 border-t border-pencil pt-5">

              <div className="flex items-center justify-between gap-2 text-xs text-graphite">

                <span>Reading progress</span>

                <span className="font-medium text-terracotta">
                  {progress}%
                </span>

              </div>

              <div className="mt-3 h-1 bg-pencil">

                <div
                  className="h-full bg-desk-accent-fill"
                  style={{
                    width: `${progress}%`,
                  }}
                />

              </div>

            </div>

            {/* ARTICLE ACTIONS */}

            <div className="mt-5 border-t border-pencil pt-3">

              {renderCopyButton()}

              <a
                href="#top"
                className="inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
              >

                <ArrowUp
                  size={17}
                  aria-hidden="true"
                />

                Back to top

              </a>

            </div>

          </div>

        </aside>

        {/* MAIN ARTICLE CONTENT */}

        <article className="min-w-0">

          <div
            ref={articleRef}
            className={styles.content}
            dangerouslySetInnerHTML={{
              __html: contentHtml,
            }}
          />

          {/* END OF ARTICLE */}

          <div className="mt-14 flex items-center gap-4 border-t border-pencil pt-7">

            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 bg-desk-accent-fill"
            />

            <p className="elevit-label">

              End of article

            </p>

          </div>

        </article>

      </div>

    </section>
  );
}
