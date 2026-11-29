
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import {
  ArrowDown,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

type Unit = {
  label: string;
  startPage: number;
};

type Props = {
  title: string;
  setName: string;
  totalPages: number;
  storageKey: string;
  imageDirectory?: string;
  extension?: string;
  imageFiles?: string[];
  imageSources?: string[];
  units?: Unit[];
};

const control =
  "inline-flex h-11 min-w-11 items-center justify-center gap-2 border border-pencil bg-ivory px-2 text-sm text-ink transition-colors hover:border-terracotta hover:text-terracotta disabled:cursor-not-allowed disabled:opacity-40";

export default function VerticalNotesReader({
  title,
  setName,
  totalPages,
  storageKey,
  imageDirectory = "",
  extension = "jpg",
  imageFiles,
  imageSources,
  units = [],
}: Props) {
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenMessage, setFullscreenMessage] = useState("");
  const [ready, setReady] = useState(false);

  const [failed, setFailed] = useState<Set<number>>(
    () => new Set()
  );

  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const pages = useRef<(HTMLElement | null)[]>([]);

  const activePage = useRef(1);
  const frame = useRef<number | null>(null);
  const zoomAnchor = useRef<number | null>(null);
  const editing = useRef(false);

  const progress = Math.round(
    (page / Math.max(1, totalPages)) * 100
  );

  const activeUnit = [...units]
    .reverse()
    .find((unit) => unit.startPage <= page);

  /* ==========================================
     UPDATE CURRENT PAGE
  ========================================== */

  const updatePage = useCallback((n: number) => {
    activePage.current = n;

    setPage(n);

    if (!editing.current) {
      setPageInput(String(n));
    }
  }, []);

  /* ==========================================
     JUMP TO PAGE
  ========================================== */

  const goTo = useCallback(
    (requested: number) => {
      if (!Number.isFinite(requested)) return;

      const n = Math.max(
        1,
        Math.min(totalPages, Math.trunc(requested))
      );

      const area = scroller.current;
      const target = pages.current[n - 1];

      if (!area || !target) return;

      const top =
        target.getBoundingClientRect().top -
        area.getBoundingClientRect().top +
        area.scrollTop -
        area.clientTop;

      area.scrollTo({
        top: Math.max(0, top),
        behavior: "instant",
      });

      updatePage(n);
      setPageInput(String(n));
    },
    [totalPages, updatePage]
  );

  /* ==========================================
     RESTORE SAVED READING POSITION
  ========================================== */

  useEffect(() => {
    let initial = 1;

    try {
      const stored = Number(
        localStorage.getItem(storageKey)
      );

      if (
        Number.isInteger(stored) &&
        stored >= 1 &&
        stored <= totalPages
      ) {
        initial = stored;
      }
    } catch {
      // Reader works without local storage.
    }

    const params = new URLSearchParams(
      window.location.search
    );

    const shared = Number(params.get("page"));

    if (
      params.has("page") &&
      Number.isInteger(shared) &&
      shared >= 1 &&
      shared <= totalPages
    ) {
      initial = shared;
    }

    goTo(initial);
    setReady(true);
  }, [goTo, storageKey, totalPages]);

  /* ==========================================
     SAVE READING POSITION
  ========================================== */

  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(
        storageKey,
        String(page)
      );
    } catch {
      // Ignore unavailable storage.
    }
  }, [page, ready, storageKey]);

  /* ==========================================
     TRACK PAGE WHILE SCROLLING
  ========================================== */

  const trackPage = useCallback(() => {
    if (frame.current !== null) return;

    frame.current = requestAnimationFrame(() => {
      frame.current = null;

      const area = scroller.current;

      if (!area) return;

      const scrollable =
        area.scrollHeight > area.clientHeight + 3;

      if (
        scrollable &&
        area.scrollHeight -
          area.clientHeight -
          area.scrollTop <=
          3
      ) {
        updatePage(totalPages);
        return;
      }

      const line =
        area.getBoundingClientRect().top +
        Math.min(64, area.clientHeight * 0.15);

      let low = 0;
      let high = totalPages - 1;
      let best = 0;

      while (low <= high) {
        const mid = (low + high) >> 1;

        const top =
          pages.current[mid]?.getBoundingClientRect().top;

        if (top === undefined) break;

        if (top <= line) {
          best = mid;
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }

      updatePage(best + 1);
    });
  }, [totalPages, updatePage]);

  useEffect(() => {
    return () => {
      if (frame.current !== null) {
        cancelAnimationFrame(frame.current);
      }
    };
  }, []);

  /* ==========================================
     FULLSCREEN
  ========================================== */

  useEffect(() => {
    const onChange = () => {
      setFullscreen(
        document.fullscreenElement === root.current
      );
    };

    document.addEventListener(
      "fullscreenchange",
      onChange
    );

    return () =>
      document.removeEventListener(
        "fullscreenchange",
        onChange
      );
  }, []);

  async function toggleFullscreen() {
    setFullscreenMessage("");

    try {
      if (
        document.fullscreenElement === root.current
      ) {
        await document.exitFullscreen();
      } else if (root.current?.requestFullscreen) {
        await root.current.requestFullscreen();
      } else {
        setFullscreenMessage(
          "Fullscreen is not supported in this browser."
        );
      }
    } catch {
      setFullscreenMessage(
        "Fullscreen is not available right now."
      );
    }
  }

  /* ==========================================
     ZOOM
  ========================================== */

  useEffect(() => {
    if (zoomAnchor.current === null) return;

    const n = zoomAnchor.current;

    zoomAnchor.current = null;

    goTo(n);
  }, [zoom, goTo]);

  function changeZoom(value: number) {
    const next = Math.min(
      200,
      Math.max(50, value)
    );

    if (next === zoom) return;

    zoomAnchor.current = activePage.current;
    setZoom(next);
  }

  /* ==========================================
     PAGE NUMBER INPUT
  ========================================== */

  function submitPage(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const requested = Number(pageInput);

    if (
      Number.isInteger(requested) &&
      requested >= 1 &&
      requested <= totalPages
    ) {
      goTo(requested);
    } else {
      setPageInput(String(activePage.current));
    }
  }

  /* ==========================================
     RESET PROGRESS
  ========================================== */

  function resetProgress() {
    goTo(1);
    changeZoom(100);

    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage errors.
    }
  }

  /* ==========================================
     KEYBOARD SHORTCUTS
  ========================================== */

  function shortcuts(
    event: KeyboardEvent<HTMLDivElement>
  ) {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.defaultPrevented
    ) {
      return;
    }

    if (
      (event.target as HTMLElement).closest(
        "input, textarea, select, button, a, [contenteditable]"
      )
    ) {
      return;
    }

    switch (event.key) {
      case "ArrowLeft":
        event.preventDefault();
        goTo(page - 1);
        break;

      case "ArrowRight":
        event.preventDefault();
        goTo(page + 1);
        break;

      case "+":
      case "=":
        event.preventDefault();
        changeZoom(zoom + 10);
        break;

      case "-":
        event.preventDefault();
        changeZoom(zoom - 10);
        break;

      case "0":
        event.preventDefault();
        changeZoom(100);
        break;
    }
  }

  /* ==========================================
     READER INTERFACE
  ========================================== */

  return (
    <div
      ref={root}
      onKeyDown={shortcuts}
      className={`notes-reader flex min-w-0 flex-col border border-pencil bg-ivory text-ink ${
        fullscreen ? "h-full w-full" : ""
      }`}
    >
      {/* READER HEADER */}

      <header className="shrink-0 border-b border-pencil p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <BookOpen
              size={21}
              className="shrink-0 text-terracotta"
              aria-hidden="true"
            />

            <div>
              <p className="font-editorial text-lg font-bold">
                {title}
              </p>

              <p className="text-xs text-graphite">
                {setName} · {totalPages} pages
              </p>
            </div>

          </div>

          {units.length > 0 && (
            <label className="flex items-center gap-2 text-xs text-graphite">

              Jump to unit

              <select
                value={activeUnit?.startPage ?? 1}
                onChange={(event) =>
                  goTo(Number(event.target.value))
                }
                className="min-h-11 border border-pencil bg-ivory px-3 text-sm text-ink"
              >
                {units.map((unit) => (
                  <option
                    key={unit.startPage}
                    value={unit.startPage}
                  >
                    {unit.label}
                  </option>
                ))}
              </select>

            </label>
          )}

        </div>

        {/* READING PROGRESS */}

        <div className="mt-4 flex justify-between text-xs text-graphite">
          <span>
            {activeUnit
              ? `${activeUnit.label} · Reading position`
              : "Reading position"}
          </span>

          <span className="font-semibold text-terracotta">
            {progress}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label="Reading position"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="mt-2 h-1 overflow-hidden bg-pencil"
        >
          <div
            className="h-full bg-terracotta motion-safe:transition-[width]"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      {/* READER TOOLBAR */}

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-pencil p-2 sm:p-3">

        <div className="flex flex-wrap items-center gap-1">

          <button
            type="button"
            className={control}
            onClick={() => goTo(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={18} />
          </button>

          <form
            onSubmit={submitPage}
            className="flex items-center gap-1"
          >
            <input
              aria-label="Go to page number"
              type="number"
              min={1}
              max={totalPages}
              value={pageInput}
              onFocus={() => {
                editing.current = true;
              }}
              onBlur={() => {
                editing.current = false;
              }}
              onChange={(event) =>
                setPageInput(event.target.value)
              }
              className="h-11 w-16 border border-pencil bg-ivory px-1 text-center text-sm tabular-nums"
            />

            <span className="whitespace-nowrap px-1 text-xs text-graphite">
              / {totalPages}
            </span>

            <button
              type="submit"
              className={control}
            >
              Go
            </button>

          </form>

          <button
            type="button"
            className={control}
            onClick={() => goTo(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
          >
            <ChevronRight size={18} />
          </button>

        </div>

        <div className="flex flex-wrap items-center gap-1">

          <button
            type="button"
            className={control}
            onClick={() => changeZoom(zoom - 10)}
            disabled={zoom <= 50}
            aria-label="Zoom out"
          >
            <ZoomOut size={18} />
          </button>

          <button
            type="button"
            className={`${control} min-w-14 tabular-nums`}
            onClick={() => changeZoom(100)}
            aria-label="Reset zoom"
          >
            {zoom}%
          </button>

          <button
            type="button"
            className={control}
            onClick={() => changeZoom(zoom + 10)}
            disabled={zoom >= 200}
            aria-label="Zoom in"
          >
            <ZoomIn size={18} />
          </button>

          <button
            type="button"
            className={control}
            onClick={toggleFullscreen}
            aria-label={
              fullscreen
                ? "Exit fullscreen"
                : "Enter fullscreen"
            }
          >
            {fullscreen ? (
              <Minimize size={18} />
            ) : (
              <Maximize size={18} />
            )}
          </button>

        </div>

      </div>

      {fullscreenMessage && (
        <p
          role="status"
          className="shrink-0 px-4 py-2 text-sm text-graphite"
        >
          {fullscreenMessage}
        </p>
      )}

      {/* ==========================================
          CONTINUOUS VERTICAL NOTES
      ========================================== */}

      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={`${title} scrolling notes`}
        onScroll={trackPage}
        className={`min-h-0 overflow-auto overscroll-contain bg-[#E8E3D8] ${
          fullscreen
            ? "flex-1"
            : "h-[72dvh] min-h-[280px] max-h-[900px]"
        }`}
        style={{
          scrollBehavior: "auto",
          overflowAnchor: "none",
        }}
      >

        <div
          className="mx-auto box-border px-2 py-3 sm:px-5"
          style={{
            width: `min(${zoom}%, ${760 * zoom / 100}px)`,
          }}
        >

          {Array.from(
            { length: totalPages },
            (_, i) => {
              const n = i + 1;

              const unitStart = units.find(
                (unit) => unit.startPage === n
              );

              const src =
                imageSources?.[i] ??
                `${imageDirectory.replace(/\/$/, "")}/${encodeURIComponent(
                  imageFiles?.[i] ??
                    `${n}.${extension}`
                )}`;

              return (
                <figure
                  key={n}
                  ref={(element) => {
                    pages.current[i] = element;
                  }}
                  className="mb-6 last:mb-0"
                >

                  {/* UNIT DIVIDER */}

                  {unitStart && (
                    <div className="mb-5 border-y border-pencil bg-ivory px-5 py-6 text-center">

                      <p className="elevit-label">
                        {title}
                      </p>

                      <h2 className="mt-2 font-editorial text-3xl font-bold text-terracotta">
                        {unitStart.label}
                      </h2>

                      <p className="mt-2 text-xs text-graphite">
                        Starting at page {n}
                      </p>

                    </div>
                  )}

                  {/* SCANNED NOTE IMAGE */}

                  <div className="relative aspect-[3/4] w-full border border-pencil bg-white">

                    {failed.has(n) ? (

                      <div
                        role="status"
                        className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-sm text-graphite"
                      >

                        Page {n} could not be loaded.

                        <button
                          type="button"
                          className={control}
                          onClick={() =>
                            setFailed((old) => {
                              const next = new Set(old);

                              next.delete(n);

                              return next;
                            })
                          }
                        >
                          Retry
                        </button>

                      </div>

                    ) : (

                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={src}
                        alt={`${title} handwritten notes, page ${n}`}
                        loading={
                          n === 1 ? "eager" : "lazy"
                        }
                        decoding="async"
                        draggable={false}
                        onError={() =>
                          setFailed((old) =>
                            new Set(old).add(n)
                          )
                        }
                        className="absolute inset-0 block h-full w-full object-contain"
                      />

                    )}

                  </div>

                  <figcaption className="py-2 text-center text-xs text-graphite">
                    Page {n} of {totalPages}
                  </figcaption>

                </figure>
              );
            }
          )}

        </div>

      </div>

      {/* FOOTER */}

      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-pencil px-3 py-2 text-xs text-graphite sm:px-5">

        <button
          type="button"
          onClick={resetProgress}
          className="inline-flex min-h-11 items-center gap-2 hover:text-terracotta"
        >
          <RotateCcw size={15} />
          Reset progress
        </button>

        <span className="inline-flex items-center gap-1">
          <ArrowDown size={14} aria-hidden="true" />
          Scroll to read
        </span>

        <span>
          Reading position saved when browser storage is available.
        </span>

      </footer>

    </div>
  );
}
