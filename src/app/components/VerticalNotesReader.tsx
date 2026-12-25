"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ArrowDown, BookOpen, ChevronLeft, ChevronRight, List, Maximize, Minimize, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";

type Unit = {
  label: string;
  startPage: number;
};

// A combined notebook supplies the ordered scan URLs, including each unit's
// original filenames. Single sets can keep using a directory of numbered scans.
type Source =
  | { imageSources: readonly string[]; imageDirectory?: string }
  | { imageDirectory: string; imageSources?: undefined };

type Props = Source & {
  title: string;
  setName: string;
  totalPages: number;
  units?: readonly Unit[];
  storageKey: string;
  extension?: string;
};

const MIN_ZOOM = 50;
const MAX_ZOOM = 300;

function clampZoom(value: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(value)));
}

function sheetWidth(percent: number) {
  return `min(${percent}%, ${760 * percent / 100}px)`;
}

type Contact = Pick<PointerEvent, "clientX" | "clientY">;

function pair(first: Contact, second: Contact) {
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
    distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
  };
}

function touchPair(touches: TouchList) {
  const first = touches.item(0);
  const second = touches.item(1);
  return touches.length === 2 && first && second ? pair(first, second) : null;
}

const control = "inline-flex h-11 min-w-11 items-center justify-center gap-2 border border-pencil bg-ivory px-2 text-sm text-ink hover:border-terracotta hover:text-terracotta disabled:cursor-not-allowed disabled:opacity-40";

const compact = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-pencil focus-visible:outline-2 focus-visible:outline-terracotta disabled:opacity-35";

export default function VerticalNotesReader({
  title, setName, totalPages, imageDirectory, imageSources, units = [], storageKey, extension = "jpg",
}: Props) {
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [zoom, setZoom] = useState(100);
  const [fullscreen, setFullscreen] = useState(false);
  const [fullscreenMessage, setFullscreenMessage] = useState("");
  const [controlsVisible, setControlsVisible] = useState(true);
  const toolbar = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const position = useRef({ width: 0, offset: 0 });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState<Set<number>>(() => new Set());
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const sheets = useRef<HTMLDivElement>(null);
  const pinching = useRef(false);
  const zoomReadout = useRef<HTMLSpanElement>(null);
  const zoomValue = useRef(100);
  const pages = useRef<(HTMLElement | null)[]>([]);
  const activePage = useRef(1);
  const frame = useRef<number | null>(null);
  const editing = useRef(false);
  const progress = totalPages > 0 ? Math.round((page / totalPages) * 100) : 0;
  const activeUnit = units.reduce<Unit | undefined>((current, unit) =>
    unit.startPage <= page && (!current || unit.startPage > current.startPage) ? unit : current,
    undefined,
  );

  const updatePage = useCallback((n: number) => {
    activePage.current = n;
    setPage(n);
    if (!editing.current) setPageInput(String(n));
  }, []);

  // The same scan can change width when the phone enters fullscreen or rotates.
  // Record the offset as a fraction of its height, independent of display pixels.
  const rememberPosition = useCallback(() => {
    const area = scroller.current;
    const target = pages.current[activePage.current - 1];
    if (!area || !target) return;
    const bounds = target.getBoundingClientRect();
    if (bounds.height > 0) {
      position.current = {
        width: bounds.width,
        offset: (area.getBoundingClientRect().top + area.clientTop - bounds.top) / bounds.height,
      };
    }
  }, []);

  const goTo = useCallback((requested: number, offset = 0) => {
    if (!Number.isFinite(requested)) return;
    const n = Math.max(1, Math.min(totalPages, Math.trunc(requested)));
    const area = scroller.current;
    const target = pages.current[n - 1];
    if (!area || !target) return;
    const bounds = target.getBoundingClientRect();
    const top = bounds.top - area.getBoundingClientRect().top + area.scrollTop - area.clientTop + offset * bounds.height;
    area.scrollTo({ top: Math.max(0, top), behavior: "instant" });
    updatePage(n);
    rememberPosition();
  }, [totalPages, updatePage, rememberPosition]);

  // A shared ?page=N link takes priority over a saved position.
  useEffect(() => {
    let initial = 1;
    try {
      const stored = Number(localStorage.getItem(storageKey));
      if (Number.isInteger(stored) && stored >= 1 && stored <= totalPages) initial = stored;
    } catch { /* Reading still works without local storage. */ }
    const shared = Number(new URLSearchParams(window.location.search).get("page"));
    if (Number.isInteger(shared) && shared >= 1 && shared <= totalPages) initial = shared;
    goTo(initial);
    setReady(true);
  }, [goTo, storageKey, totalPages]);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(storageKey, String(page)); } catch { /* Storage may be disabled. */ }
  }, [page, ready, storageKey]);

  const restoreAfterResize = useCallback(() => {
    if (pinching.current) return false;
    const width = pages.current[0]?.getBoundingClientRect().width;
    const saved = position.current;
    if (!width || !saved.width || width === saved.width) return false;
    goTo(activePage.current, saved.offset);
    return true;
  }, [goTo]);

  useLayoutEffect(() => {
    const first = pages.current[0];
    if (!first) return;
    const observer = new ResizeObserver(restoreAfterResize);
    observer.observe(first);
    return () => observer.disconnect();
  }, [restoreAfterResize]);

  const trackPage = useCallback(() => {
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const area = scroller.current;
      if (!area || pinching.current || restoreAfterResize()) return;
      if (area.scrollHeight > area.clientHeight && area.scrollHeight - area.clientHeight - area.scrollTop <= 3) {
        updatePage(totalPages);
        rememberPosition();
        return;
      }
      // Find the page crossing a line near the top of the reading viewport.
      const line = area.getBoundingClientRect().top + Math.min(64, area.clientHeight * 0.15);
      let low = 0, high = totalPages - 1, best = 0;
      while (low <= high) {
        const mid = (low + high) >> 1;
        const top = pages.current[mid]?.getBoundingClientRect().top;
        if (top === undefined) break;
        if (top <= line) { best = mid; low = mid + 1; }
        else high = mid - 1;
      }
      updatePage(best + 1);
      rememberPosition();
    });
  }, [totalPages, updatePage, restoreAfterResize, rememberPosition]);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    window.clearTimeout(hideTimer.current);
  }, []);

  const hideControls = useCallback(() => {
    window.clearTimeout(hideTimer.current);
    if (toolbar.current?.contains(document.activeElement)) {
      scroller.current?.focus({ preventScroll: true });
    }
    setControlsVisible(false);
  }, []);

  const showControls = useCallback(() => {
    setControlsVisible(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      // Keep controls available while typing or navigating by keyboard.
      if (!toolbar.current?.querySelector("input:focus, select:focus, :focus-visible")) hideControls();
    }, 3000);
  }, [hideControls]);

  useEffect(() => {
    const onChange = () => {
      const entered = document.fullscreenElement === root.current;
      // Native Back/Escape can remove a focused input without firing blur.
      editing.current = false;
      setPageInput(String(activePage.current));
      setFullscreen(entered);
      if (entered) showControls();
      else window.clearTimeout(hideTimer.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [showControls]);

  useLayoutEffect(() => {
    zoomValue.current = zoom;
    restoreAfterResize();
  }, [fullscreen, zoom, restoreAfterResize]);

  useLayoutEffect(() => {
    if (fullscreen) scroller.current?.focus({ preventScroll: true });
  }, [fullscreen]);

  // Both modes share the same zoom geometry. Fullscreen captures touch pointers
  // before the browser can claim a pan, even if one finger lands first.
  useLayoutEffect(() => {
    const area = scroller.current;
    const stack = sheets.current;
    if (!area || !stack) return;

    let anchor: {
      scan: Element;
      x: number;
      y: number;
      distance: number;
      zoom: number;
    } | null = null;
    let pending: ReturnType<typeof touchPair> = null;
    let paint: number | null = null;
    let currentZoom = zoomValue.current;

    function draw() {
      paint = null;
      if (!pending || !anchor || !stack || !area) return;
      const point = pending;
      pending = null;
      currentZoom = clampZoom(anchor.zoom * point.distance / anchor.distance);

      // Update once per frame without re-rendering every scan on each move.
      stack.style.width = sheetWidth(currentZoom);
      if (zoomReadout.current) zoomReadout.current.textContent = currentZoom + "%";
      const rect = anchor.scan.getBoundingClientRect();
      area.scrollBy({
        left: rect.left + anchor.x * rect.width - point.x,
        top: rect.top + anchor.y * rect.height - point.y,
        behavior: "instant",
      });
    }

    function finish() {
      if (!anchor) return;
      if (paint !== null) cancelAnimationFrame(paint);
      draw();
      anchor = null;
      pinching.current = false;
      rememberPosition();
      zoomValue.current = currentZoom;
      if (zoomReadout.current) zoomReadout.current.hidden = true;
      setZoom(currentZoom);
      trackPage();
    }

    function begin(point: ReturnType<typeof pair>) {
      if (point.distance < 1) return;
      currentZoom = zoomValue.current;
      // Anchor to the scan under the midpoint, even far down a combined set.
      // Captions and gaps have fixed heights and must not scale with the scan.
      let low = 0;
      let high = totalPages - 1;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        const bounds = pages.current[mid]?.getBoundingClientRect();
        if (!bounds) return;
        if (bounds.bottom < point.y) low = mid + 1;
        else high = mid;
      }
      const scan = pages.current[low]?.firstElementChild;
      if (!scan) return;
      const rect = scan.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pinching.current = true;
      anchor = {
        scan, distance: point.distance, zoom: currentZoom,
        x: (point.x - rect.left) / rect.width,
        y: (point.y - rect.top) / rect.height,
      };
      if (fullscreen) hideControls();
      if (zoomReadout.current) {
        zoomReadout.current.textContent = currentZoom + "%";
        zoomReadout.current.hidden = false;
      }
    }

    function queue(point: ReturnType<typeof pair> | null) {
      if (!anchor || !point) return;
      pending = point;
      if (paint === null) paint = requestAnimationFrame(draw);
    }

    if (fullscreen && "PointerEvent" in window) {
      const viewport = area;
      const contacts = new Map<number, Contact>();
      let dragged = false;
      let inertia = 0;
      let lastTime = 0;
      let vx = 0, vy = 0;

      function coast(time: number) {
        const dt = Math.min(32, Math.max(0, time - lastTime));
        lastTime = time;
        const decay = Math.exp(-dt / 185);
        vx *= decay;
        vy *= decay;
        if (Math.hypot(vx, vy) < 0.04) return;
        viewport.scrollBy(vx * dt, vy * dt);
        inertia = requestAnimationFrame(coast);
      }

      function down(event: PointerEvent) {
        if (event.pointerType !== "touch") {
          dragged = false;
          return;
        }
        if ((event.target as Element).closest("button, a, input")) return;
        cancelAnimationFrame(inertia);
        vx = vy = 0;
        lastTime = performance.now();
        contacts.set(event.pointerId, event);
        viewport.setPointerCapture(event.pointerId);
        if (contacts.size === 1) dragged = false;
        if (contacts.size === 2) {
          dragged = true;
          const [a, b] = Array.from(contacts.values());
          if (a && b) begin(pair(a, b));
        }
      }

      function drag(event: PointerEvent) {
        const prev = contacts.get(event.pointerId);
        if (!prev) return;
        const dx = prev.clientX - event.clientX;
        const dy = prev.clientY - event.clientY;
        if (!dragged && Math.hypot(dx, dy) < 4) return;
        contacts.set(event.pointerId, event);
        if (contacts.size === 2) {
          const [a, b] = Array.from(contacts.values());
          if (a && b) queue(pair(a, b));
          return;
        }
        if (contacts.size !== 1) return;
        if (!dragged) hideControls();
        dragged = true;
        viewport.scrollBy(dx, dy);
        const now = performance.now();
        const dt = Math.max(8, now - lastTime);
        vx = 0.6 * vx + 0.4 * dx / dt;
        vy = 0.6 * vy + 0.4 * dy / dt;
        lastTime = now;
      }

      function up(event: PointerEvent) {
        if (!contacts.delete(event.pointerId)) return;
        if (anchor && contacts.size < 2) {
          finish();
          vx = vy = 0;
          lastTime = performance.now();
        }
        if (!contacts.size && dragged && event.type === "pointerup" && performance.now() - lastTime < 75) {
          inertia = requestAnimationFrame(coast);
        }
      }

      function ignoreDragClick(event: MouseEvent) {
        if (!dragged || !event.detail) return;
        event.preventDefault();
        event.stopPropagation();
      }

      function stop() {
        contacts.clear();
        cancelAnimationFrame(inertia);
        finish();
      }
      viewport.addEventListener("pointerdown", down);
      viewport.addEventListener("pointermove", drag);
      viewport.addEventListener("pointerup", up);
      viewport.addEventListener("pointercancel", up);
      viewport.addEventListener("lostpointercapture", up);
      viewport.addEventListener("click", ignoreDragClick, true);
      window.addEventListener("blur", stop);
      return () => {
        viewport.removeEventListener("pointerdown", down);
        viewport.removeEventListener("pointermove", drag);
        viewport.removeEventListener("pointerup", up);
        viewport.removeEventListener("pointercancel", up);
        viewport.removeEventListener("lostpointercapture", up);
        viewport.removeEventListener("click", ignoreDragClick, true);
        window.removeEventListener("blur", stop);
        cancelAnimationFrame(inertia);
        if (paint !== null) cancelAnimationFrame(paint);
        if (anchor) stack.style.width = sheetWidth(zoomValue.current);
        pinching.current = false;
      };
    }

    // Normal view keeps native one-finger scrolling. Also used on browsers
    // without pointer events.
    function start(event: TouchEvent) {
      if (event.touches.length !== 2) {
        finish();
        return;
      }
      const point = touchPair(event.touches);
      if (!point || point.distance < 1 || !area) return;
      for (let i = 0; i < 2; i++) {
        const target = event.touches.item(i)?.target;
        if (!(target instanceof Node) || !area.contains(target)) return;
      }
      if (event.cancelable) event.preventDefault();
      begin(point);
    }

    function move(event: TouchEvent) {
      if (!anchor) return;
      if (event.cancelable) event.preventDefault();
      queue(touchPair(event.touches));
    }

    area.addEventListener("touchstart", start, { passive: false });
    area.addEventListener("touchmove", move, { passive: false });
    area.addEventListener("touchend", finish);
    area.addEventListener("touchcancel", finish);
    return () => {
      area.removeEventListener("touchstart", start);
      area.removeEventListener("touchmove", move);
      area.removeEventListener("touchend", finish);
      area.removeEventListener("touchcancel", finish);
      if (paint !== null) cancelAnimationFrame(paint);
      if (anchor) stack.style.width = sheetWidth(zoomValue.current);
      pinching.current = false;
    };
  }, [fullscreen, hideControls, rememberPosition, totalPages, trackPage]);

  function changeZoom(value: number) {
    const next = clampZoom(value);
    if (next === zoom) return;
    rememberPosition();
    setZoom(next);
  }

  async function toggleFullscreen() {
    rememberPosition();
    setFullscreenMessage("");
    try {
      if (document.fullscreenElement === root.current) await document.exitFullscreen();
      else if (root.current?.requestFullscreen) await root.current.requestFullscreen();
      else setFullscreenMessage("Fullscreen is not supported in this browser.");
    } catch { setFullscreenMessage("Fullscreen is not available right now."); }
  }

  function submitPage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const n = Number(pageInput);
    if (Number.isInteger(n) && n >= 1 && n <= totalPages) goTo(n);
    setPageInput(String(activePage.current));
    if (fullscreen) hideControls();
  }

  function resetProgress() {
    goTo(1);
    changeZoom(100);
    try { localStorage.setItem(storageKey, "1"); } catch { /* Ignore storage errors. */ }
  }

  function shortcuts(event: KeyboardEvent<HTMLDivElement>) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    if (fullscreen && (event.key === "Enter" || event.key === " ") && event.target === scroller.current) {
      event.preventDefault();
      if (controlsVisible) hideControls();
      else showControls();
      return;
    }
    if ((event.target as HTMLElement).closest("input,textarea,select,button,a,[contenteditable]")) return;
    switch (event.key) {
      case "ArrowLeft": event.preventDefault(); goTo(page - 1); break;
      case "ArrowRight": event.preventDefault(); goTo(page + 1); break;
      case "+": case "=": event.preventDefault(); changeZoom(zoom + 10); break;
      case "-": event.preventDefault(); changeZoom(zoom - 10); break;
      case "0": event.preventDefault(); changeZoom(100); break;
    }
  }

  if (totalPages < 1) {
    return <p role="status" className="p-4 text-sm text-graphite">No pages are available for this set.</p>;
  }

  const unitPicker = units.length > 0 && (
    <label className={fullscreen ? `${compact} relative focus-within:ring-2 focus-within:ring-inset focus-within:ring-terracotta` : "inline-flex max-w-full items-center gap-2"}>
      {fullscreen && <List size={18} aria-hidden="true" />}
      <select
        aria-label="Jump to unit"
        value={activeUnit?.startPage ?? ""}
        onChange={(event) => {
          goTo(Number(event.currentTarget.value));
          if (fullscreen) hideControls();
        }}
        className={fullscreen
          ? "absolute inset-0 h-full w-full cursor-pointer opacity-0"
          : `${control} max-w-full`}
      >
        {!activeUnit && <option value="" disabled>Jump to unit</option>}
        {units.map((unit) => (
          <option key={unit.startPage} value={unit.startPage}>{unit.label}</option>
        ))}
      </select>
    </label>
  );

  return (
    <div ref={root} onKeyDown={shortcuts} className={`notes-reader flex min-w-0 flex-col border border-pencil bg-ivory text-ink ${fullscreen ? "relative h-full w-full border-none" : ""}`}>
      <header hidden={fullscreen} className="shrink-0 border-b border-pencil p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <BookOpen size={20} className="shrink-0 text-terracotta" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-editorial text-lg font-bold">{title}</p>
            <p className="text-xs text-graphite">{setName} · {totalPages} pages</p>
          </div>
        </div>
        {!fullscreen && unitPicker && <div className="mt-3">{unitPicker}</div>}
        <div className="mt-4 flex justify-between text-xs text-graphite">
          <span>Reading position</span><span className="font-semibold tabular-nums text-terracotta">{progress}%</span>
        </div>
        <div role="progressbar" aria-label="Reading progress by current page" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} className="mt-2 h-1 overflow-hidden bg-pencil">
          <div className="h-full bg-terracotta motion-safe:transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </header>
      <div style={fullscreen ? { display: "none" } : undefined} className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-pencil p-2 sm:p-3">
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" className={control} onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft size={18} /></button>
          <form onSubmit={submitPage} className="flex items-center gap-1">
            <input aria-label="Go to page number" type="number" min={1} max={totalPages} value={pageInput} onFocus={() => { editing.current = true; }} onBlur={() => { editing.current = false; }} onChange={(e) => setPageInput(e.target.value)} className="h-11 w-14 border border-pencil bg-ivory px-1 text-center text-sm tabular-nums" />
            <span className="whitespace-nowrap px-1 text-xs text-graphite">/ {totalPages}</span>
            <button type="submit" className={control}>Go</button>
          </form>
          <button type="button" className={control} onClick={() => goTo(page + 1)} disabled={page >= totalPages} aria-label="Next page"><ChevronRight size={18} /></button>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" className={control} onClick={() => changeZoom(zoom - 10)} disabled={zoom <= MIN_ZOOM} aria-label="Zoom out"><ZoomOut size={18} /></button>
          <button type="button" className={`${control} min-w-14 tabular-nums`} onClick={() => changeZoom(100)} aria-label={`Reset zoom, currently ${zoom} percent`}>{zoom}%</button>
          <button type="button" className={control} onClick={() => changeZoom(zoom + 10)} disabled={zoom >= MAX_ZOOM} aria-label="Zoom in"><ZoomIn size={18} /></button>
          <button type="button" className={control} onClick={toggleFullscreen} aria-label="Enter fullscreen"><Maximize size={18} /></button>
        </div>
      </div>
      {fullscreenMessage && <p role="status" className="shrink-0 px-4 py-2 text-sm text-graphite">{fullscreenMessage}</p>}
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={`${title} scrolling notes. Pinch with two fingers to zoom. Use arrow keys to scroll, left and right to change page.${fullscreen ? " Tap or press Enter to toggle controls." : ""}`}
        onScroll={trackPage}
        onTouchMove={fullscreen && controlsVisible ? hideControls : undefined}
        onWheel={fullscreen && controlsVisible ? hideControls : undefined}
        onClick={fullscreen ? (event) => {
          if ((event.target as HTMLElement).closest("button, a, input")) return;
          if (controlsVisible) hideControls();
          else showControls();
        } : undefined}
        className={`min-h-0 overflow-auto overscroll-contain bg-[#E8E3D8] ${fullscreen ? "flex-1 outline-none" : "h-[72dvh] min-h-[280px] max-h-[900px]"}`}
        style={{ scrollBehavior: "auto", overflowAnchor: "none", touchAction: fullscreen && typeof PointerEvent !== "undefined" ? "none" : "pan-x pan-y", userSelect: fullscreen ? "none" : undefined }}
      >
        {/* Stable portrait frames allow lazy loading without shifting page positions. */}
        <div ref={sheets} className={`mx-auto box-border ${fullscreen ? "" : "px-2 py-3 sm:px-5"}`} style={{ width: sheetWidth(zoom) }}>
          {Array.from({ length: totalPages }, (_, i) => {
            const n = i + 1;
            const src = imageSources !== undefined
              ? imageSources[i]
              : `${imageDirectory.replace(/\/$/, "")}/${n}.${extension}`;
            return (
              <figure key={n} ref={(el) => { pages.current[i] = el; }} className="mb-6 last:mb-0">
                <div className="relative aspect-[3/4] w-full border border-pencil bg-white">
                  {!src || failed.has(n) ? (
                    <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-sm text-graphite">
                      Page {n} could not be loaded.
                      {src && <button type="button" className={control} onClick={() => setFailed((old) => { const next = new Set(old); next.delete(n); return next; })}>Retry</button>}
                    </div>
                  ) : (
                    /* Original scans are served directly; no re-encoding or guessed dimensions. */
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={`${title} handwritten notes, page ${n}`} loading={n === 1 ? "eager" : "lazy"} decoding="async" draggable={false} onError={() => setFailed((old) => new Set(old).add(n))} className="absolute inset-0 block h-full w-full object-contain" />
                  )}
                </div>
                <figcaption className="py-2 text-center text-xs text-graphite">Page {n} of {totalPages}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
      {fullscreen && (
        <span
          ref={zoomReadout}
          hidden
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-1/2 z-10 -translate-x-1/2 rounded-full bg-ink/85 px-3 py-1 text-sm tabular-nums text-white"
        />
      )}
      {fullscreen && (
        <div
          ref={toolbar}
          role="group"
          aria-label="Fullscreen reading controls"
          onFocus={showControls}
          onBlur={showControls}
          onPointerDown={showControls}
          className={`absolute left-1/2 z-10 flex w-max max-w-full -translate-x-1/2 items-center overflow-x-auto rounded-full border border-pencil bg-ivory text-ink shadow-md motion-safe:transition-opacity focus-within:pointer-events-auto focus-within:opacity-100 ${controlsVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}
          style={{ top: "calc(env(safe-area-inset-top, 0px) + 8px)" }}
        >
          <button type="button" className={compact} onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft size={19} /></button>
          <form onSubmit={submitPage} className="flex shrink-0 items-center">
            <input
              aria-label="Go to page number"
              type="text" inputMode="numeric" enterKeyHint="go" pattern="[0-9]+"
              value={pageInput}
              onFocus={(event) => { editing.current = true; event.target.select(); }}
              onBlur={() => { editing.current = false; setPageInput(String(activePage.current)); }}
              onChange={(event) => setPageInput(event.target.value)}
              className="h-11 w-11 bg-transparent text-center text-base font-semibold tabular-nums text-terracotta"
            />
            <span className={`whitespace-nowrap pr-1 text-xs tabular-nums text-graphite ${units.length ? "max-[355px]:hidden" : ""}`}>/ {totalPages}</span>
          </form>
          <button type="button" className={compact} onClick={() => goTo(page + 1)} disabled={page >= totalPages} aria-label="Next page"><ChevronRight size={19} /></button>
          {unitPicker}
          <button type="button" className={compact} onClick={() => changeZoom(zoom - 10)} disabled={zoom <= MIN_ZOOM} aria-label="Zoom out"><ZoomOut size={19} /></button>
          <button type="button" className={`${compact} text-xs tabular-nums ${units.length ? "max-[400px]:hidden" : "max-[350px]:hidden"}`} onClick={() => changeZoom(100)} aria-label={`Reset zoom, currently ${zoom} percent`}>{zoom}%</button>
          <button type="button" className={compact} onClick={() => changeZoom(zoom + 10)} disabled={zoom >= MAX_ZOOM} aria-label="Zoom in"><ZoomIn size={19} /></button>
          <button type="button" className={`${compact} text-terracotta`} onClick={toggleFullscreen} aria-label="Exit fullscreen"><Minimize size={19} /></button>
        </div>
      )}
      <footer style={fullscreen ? { display: "none" } : undefined} className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-pencil px-3 py-2 text-xs text-graphite sm:px-5">
        <button type="button" onClick={resetProgress} className="inline-flex min-h-11 items-center gap-2 hover:text-terracotta"><RotateCcw size={15} /> Reset progress</button>
        <span className="inline-flex items-center gap-1"><ArrowDown size={14} aria-hidden="true" /> Scroll to read</span>
        <span>Reading position saved when browser storage is available.</span>
      </footer>
    </div>
  );
}
