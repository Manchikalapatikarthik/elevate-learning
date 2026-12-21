"use client";

import {
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import { X } from "lucide-react";

interface ProjectOverlayProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}

export default function ProjectOverlay({
  title,
  children,
  onClose,
  busy = false,
}: ProjectOverlayProps) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow =
      document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow =
      "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (
          event.target ===
            event.currentTarget &&
          !busy
        ) {
          onClose();
        }
      }}
      className="
        fixed inset-0 m-auto
        max-h-[92dvh]
        w-[calc(100%-24px)]
        max-w-4xl
        overflow-y-auto
        overscroll-contain
        border border-pencil
        bg-paper
        p-0 text-ink
        shadow-2xl
        backdrop:bg-black/60
        sm:w-[calc(100%-64px)]
      "
    >
      {/* WORKSPACE HEADER */}

      <div
        className="
          sticky top-0 z-20
          flex items-center
          justify-between gap-4
          border-b border-pencil
          bg-paper
          px-5 py-4
          sm:px-8
        "
      >
        <span
          className="
            font-technical
            text-xs font-semibold
            uppercase tracking-widest
            text-graphite
          "
        >
          {title}
        </span>

        <button
          type="button"
          disabled={busy}
          onClick={onClose}
          aria-label="Close window"
          title="Close window"
          className="
            flex h-10 w-10
            shrink-0
            items-center justify-center
            border border-pencil
            bg-ivory text-ink
            transition-colors
            hover:bg-desk-hover
            disabled:cursor-not-allowed
            disabled:opacity-50
          "
        >
          <X size={20} />
        </button>
      </div>

      {/* WORKSPACE CONTENT */}

      <div className="p-4 sm:p-8">
        {children}
      </div>

    </dialog>
  );
}