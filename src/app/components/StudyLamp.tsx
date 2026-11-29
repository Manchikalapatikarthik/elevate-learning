
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
} from "react";

import styles from "./StudyLamp.module.css";

/* ==========================================
   GLOBAL THEME
========================================== */

type Theme = "light" | "dark";

const STORAGE_KEY = "elevit-theme";
const THEME_EVENT = "elevit:theme-change";

let transitionTimer:
  ReturnType<typeof setTimeout> | undefined;

function getTheme(): Theme {
  return document.documentElement.dataset
    .elevitTheme === "dark"
    ? "dark"
    : "light";
}

function getServerTheme(): Theme {
  return "light";
}

function subscribe(callback: () => void) {
  window.addEventListener(
    THEME_EVENT,
    callback
  );

  return () => {
    window.removeEventListener(
      THEME_EVENT,
      callback
    );
  };
}

function applyTheme(
  theme: Theme,
  animate = false,
  save = true
) {
  const root = document.documentElement;

  clearTimeout(transitionTimer);

  if (
    animate &&
    !window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  ) {
    root.setAttribute(
      "data-elevit-theme-changing",
      ""
    );

    transitionTimer = setTimeout(() => {
      root.removeAttribute(
        "data-elevit-theme-changing"
      );
    }, 650);

  } else {
    root.removeAttribute(
      "data-elevit-theme-changing"
    );
  }

  root.dataset.elevitTheme = theme;

  if (save) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        theme
      );
    } catch {
      // Theme still works when storage is disabled.
    }
  }

  window.dispatchEvent(
    new Event(THEME_EVENT)
  );
}

/* ==========================================
   THEME SYNCHRONISATION
========================================== */

export function ThemeSync() {
  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_KEY);

      applyTheme(
        saved === "dark" ? "dark" : "light",
        false,
        false
      );

    } catch {
      // Keep the theme already applied to the page.
    }

    function onStorage(event: StorageEvent) {
      if (
        event.key === STORAGE_KEY ||
        event.key === null
      ) {
        applyTheme(
          event.newValue === "dark"
            ? "dark"
            : "light",
          true,
          false
        );
      }
    }

    window.addEventListener(
      "storage",
      onStorage
    );

    return () => {
      window.removeEventListener(
        "storage",
        onStorage
      );
    };

  }, []);

  return null;
}

/* ==========================================
   STUDY LAMP
========================================== */

export default function StudyLamp({
  variant = "compact",
}: {
  variant?: "compact" | "large";
}) {
  const theme = useSyncExternalStore(
    subscribe,
    getTheme,
    getServerTheme
  );

  const dark = theme === "dark";

  const [pull, setPull] = useState(0);

  const [dragging, setDragging] =
    useState(false);

  const pointer = useRef<{
    id: number;
    y: number;
  } | null>(null);

  const svgRef =
    useRef<SVGSVGElement>(null);

  const id = useId();

  const glowId = `glow-${id}`;
  const beamId = `beam-${id}`;

  /* ========================================
     TOGGLE THE WEBSITE THEME
  ======================================== */

  function toggleTheme() {
    applyTheme(
      getTheme() === "dark"
        ? "light"
        : "dark",
      true
    );
  }

  /* ========================================
     PULL CORD INTERACTION
  ======================================== */

  function handlePointerDown(
    event: PointerEvent<HTMLButtonElement>
  ) {
    if (
      !event.isPrimary ||
      event.button !== 0
    ) {
      return;
    }

    pointer.current = {
      id: event.pointerId,
      y: event.clientY,
    };

    setDragging(true);
    setPull(0);

    event.currentTarget.setPointerCapture(
      event.pointerId
    );
  }

  function handlePointerMove(
    event: PointerEvent<HTMLButtonElement>
  ) {
    if (
      pointer.current?.id !== event.pointerId
    ) {
      return;
    }

    const delta =
      event.clientY - pointer.current.y;

    const height =
      svgRef.current
        ?.getBoundingClientRect().height || 112;

    const distance =
      (delta * 112) / height;

    setPull(
      Math.min(
        24,
        Math.max(0, distance)
      )
    );
  }

  function releaseCord() {
    pointer.current = null;
    setDragging(false);
    setPull(0);
  }

  /* ========================================
     LAMP ILLUSTRATION
  ======================================== */

  return (
    <div
      className={
        variant === "large"
          ? styles.largeWrapper
          : styles.compactWrapper
      }
    >

      <button
        type="button"
        aria-label="Dark mode"
        aria-pressed={dark}
        title={
          dark
            ? "Switch on the Study Lamp"
            : "Switch off the Study Lamp"
        }
        className={[
          styles.lampButton,
          variant === "large"
            ? styles.large
            : styles.compact,
        ].join(" ")}
        data-night={dark}
        data-dragging={dragging}
        onClick={toggleTheme}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={releaseCord}
        onPointerCancel={releaseCord}
        onLostPointerCapture={releaseCord}
      >

        <svg
          ref={svgRef}
          viewBox="0 0 100 112"
          aria-hidden="true"
          className={styles.lampSvg}
        >

          <defs>

            <radialGradient id={glowId}>

              <stop
                offset="0%"
                stopColor="#FFD881"
                stopOpacity=".65"
              />

              <stop
                offset="100%"
                stopColor="#FFD881"
                stopOpacity="0"
              />

            </radialGradient>

            <linearGradient
              id={beamId}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >

              <stop
                offset="0%"
                stopColor="#FFD881"
                stopOpacity=".6"
              />

              <stop
                offset="100%"
                stopColor="#FFD881"
                stopOpacity="0"
              />

            </linearGradient>

          </defs>

          {/* WARM LIGHT */}

          <g className={styles.glow}>

            <ellipse
              cx="50"
              cy="65"
              rx="46"
              ry="46"
              fill={`url(#${glowId})`}
            />

            <path
              d="M28 45 L2 112 H98 L72 45 Z"
              fill={`url(#${beamId})`}
            />

          </g>

          {/* TOP CABLE */}

          <path
            d="M50 0 V19"
            stroke="currentColor"
            strokeWidth="2"
          />

          {/* HOLDER */}

          <rect
            x="45"
            y="16"
            width="10"
            height="10"
            rx="2"
            fill="currentColor"
          />

          {/* LAMPSHADE */}

          <path
            d="M36 23 H64 L82 47 Q50 55 18 47 Z"
            className={styles.shade}
            strokeWidth="1.2"
          />

          {/* INNER SHADE */}

          <ellipse
            cx="50"
            cy="47"
            rx="32"
            ry="5"
            className={styles.innerShade}
          />

          {/* LIGHT BULB */}

          <path
            d="M45 48 A5 5 0 0 0 55 48"
            className={styles.bulb}
          />

          {/* PULL CORD */}

          <path
            d="M72 48 V78"
            stroke="currentColor"
            strokeWidth="1.4"
            className={styles.cord}
            style={{
              transform: `scaleY(${1 + pull / 30})`,
            }}
          />

          {/* CORD HANDLE */}

          <g
            className={styles.handle}
            style={{
              transform: `translateY(${pull}px)`,
            }}
          >

            <circle
              cx="72"
              cy="81"
              r="3.8"
              className={styles.knob}
            />

            <circle
              cx="72"
              cy="80"
              r="1"
              fill="#FFFFFF"
              opacity=".35"
            />

          </g>

        </svg>

      </button>

      {variant === "large" && (

        <div className={styles.caption}>

          <span className={styles.modeLabel}>

            {dark
              ? "The Night Study Desk"
              : "The Study Desk"}

          </span>

          <span className={styles.instructions}>

            Pull the cord or tap the lamp.

          </span>

        </div>

      )}

    </div>
  );
}
