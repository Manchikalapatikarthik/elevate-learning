
"use client";

import { useEffect, useRef, useState } from "react";
import DOMPurify from "dompurify";
import { renderTechnicalPreview } from "../../lib/journalTechnical";

import {
  Monitor,
  Smartphone,
  X,
} from "lucide-react";

type Props = {
  title: string;
  excerpt?: string;
  author?: string;
  category?: string;
  coverImage?: string;
  content: string;
  onClose: () => void;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function safeImageUrl(value?: string) {
  if (!value) return "";

  try {
    const url = new URL(value);

    return url.protocol === "https:"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export default function StudioPreview({
  title,
  excerpt,
  author,
  category,
  coverImage,
  content,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [device, setDevice] =
    useState<"desktop" | "mobile">("desktop");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const safeContent =
    typeof window !== "undefined"
      ? DOMPurify.sanitize(content, {
          FORBID_TAGS: [
            "script",
            "iframe",
            "object",
            "embed",
            "form",
            "style",
            "meta",
            "base",
            "link",
          ],
        })
      : "";

  const renderedContent = renderTechnicalPreview(safeContent);

  const image = safeImageUrl(coverImage);

  const previewDocument = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">

<meta http-equiv="Content-Security-Policy"
content="default-src 'none'; img-src https:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none';">

<style>
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    color: #22241f;
    background: #f6f3ea;
    font-family: Arial, sans-serif;
  }

  header {
    padding: 22px 6%;
    border-bottom: 1px solid #dcd8ce;
    color: #ad493a;
    font-size: 26px;
    font-weight: bold;
  }

  main {
    max-width: 850px;
    margin: auto;
    padding: 48px 24px 70px;
  }

  .category {
    color: #ad493a;
    font-size: 11px;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  h1, h2, h3, h4, h5, h6 {
    font-family: Georgia, serif;
    line-height: 1.25;
  }

  .article-title {
    font-size: clamp(32px, 5vw, 56px);
    letter-spacing: -1.8px;
    margin: 18px 0;
  }

  .excerpt {
    font-size: 18px;
    color: #6b6a61;
    line-height: 1.75;
  }

  .author {
    font-size: 13px;
    color: #6b6a61;
    margin: 24px 0;
  }

  .cover {
    width: 100%;
    max-height: 500px;
    object-fit: contain;
    margin: 20px 0 35px;
  }

  .content {
    font-size: 17px;
    line-height: 1.9;
    overflow-wrap: anywhere;
  }

  .content p {
    margin: 0 0 1.5em;
  }

  .content h2 {
    font-size: 30px;
    margin-top: 1.8em;
  }

  .content h3 {
    font-size: 23px;
    margin-top: 1.6em;
  }

  img {
    max-width: 100%;
    height: auto;
  }

  figure {
    margin: 24px 0;
  }

  figcaption {
    font-size: 13px;
    color: #6b6a61;
    text-align: center;
  }

  blockquote {
    margin: 24px 0;
    padding: 20px;
    border-left: 3px solid #ad493a;
    background: #eae4d8;
  }

  table {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
    margin: 24px 0;
  }

  th, td {
    padding: 10px 14px;
    border: 1px solid #dcd8ce;
    min-width: 90px;
  }

  th {
    background: #eae4d8;
  }

  td p, th p {
    margin: 0;
  }

  pre {
    background: #22241f;
    color: #f6f3ea;
    overflow-x: auto;
    padding: 20px;
    font-size: 13px;
    line-height: 1.7;
  }

  a {
    color: #ad493a;
    pointer-events: none;
  }

  mark {
    background: #ffe066;
  }

  hr {
    border: 0;
    border-top: 1px solid #dcd8ce;
    margin: 30px 0;
  }

[data-type="block-math"] {
display: block;
      max-width: 100%;
      overflow-x: auto;
      margin: 1.6em 0;
      padding: 0.8em;
      text-align: center;
}

[data-type="inline-math"] {
display: inline-block;
      vertical-align: middle;
      max-width: 100%;
}

.tiptap-mathematics-render--editable {
cursor: pointer;
}

.hljs-keyword, .hljs-selector-tag {
color: #D5A6FF;
}

.hljs-string, .hljs-addition {
color: #B8D99A;
}

.hljs-number, .hljs-literal {
color: #F6C177;
}

.hljs-comment, .hljs-quote {
color: #ADB5A2;
      font-style: italic;
}

.hljs-title, .hljs-function {
color: #A7D8FF;
}

.hljs-built_in, .hljs-type {
color: #F2B8A2;
}

.hljs-meta, .hljs-attr {
color: #EBCB8B;
}

.hljs-variable, .hljs-params {
color: #F6F3EA;
}

  @media (max-width: 500px) {
    main {
      padding: 30px 19px 50px;
    }

    .content {
      font-size: 16px;
    }

    .content h2 {
      font-size: 25px;
    }
  }
</style>
</head>

<body>

<header>ELEVIT.</header>

<main>

<div class="category">
  ${escapeHtml(category || "The ELEVIT Journal")}
</div>

<h1 class="article-title">
  ${escapeHtml(title || "Untitled article")}
</h1>

<p class="excerpt">
  ${escapeHtml(excerpt || "")}
</p>

<p class="author">
  By ${escapeHtml(author || "ELEVIT Editorial Team")}
</p>

${
  image
    ? `<img class="cover" src="${escapeHtml(image)}" alt="Article cover">`
    : ""
}

<div class="content">
  ${renderedContent}
</div>

</main>

</body>
</html>
`;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="studio-preview-title"
      className="fixed inset-0 m-auto h-[92dvh] w-[96vw] max-w-[1200px] overflow-hidden border border-pencil bg-paper text-ink backdrop:bg-black/60"
    >
      <div className="flex h-full flex-col">

        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-pencil bg-ivory p-3 sm:p-5">

          <div>
            <p className="elevit-label text-terracotta">
              ELEVIT Studio
            </p>

            <h2
              id="studio-preview-title"
              className="font-editorial text-xl font-bold"
            >
              Article preview
            </h2>
          </div>

          <div className="flex items-center gap-2">

            <button
              type="button"
              aria-label="Desktop preview"
              aria-pressed={device === "desktop"}
              onClick={() => setDevice("desktop")}
              className={`min-h-11 border border-pencil px-3 ${
                device === "desktop"
                  ? "bg-ink text-white"
                  : "bg-ivory text-ink"
              }`}
            >
              <Monitor size={19} />
            </button>

            <button
              type="button"
              aria-label="Mobile preview"
              aria-pressed={device === "mobile"}
              onClick={() => setDevice("mobile")}
              className={`min-h-11 border border-pencil px-3 ${
                device === "mobile"
                  ? "bg-ink text-white"
                  : "bg-ivory text-ink"
              }`}
            >
              <Smartphone size={19} />
            </button>

            <button
              type="button"
              aria-label="Close preview"
              onClick={() => dialogRef.current?.close()}
              className="min-h-11 min-w-11 text-graphite hover:text-terracotta"
            >
              <X size={23} className="mx-auto" />
            </button>

          </div>
        </header>

        <div className="flex min-h-0 flex-1 justify-center bg-[#E5E1D7] p-2 sm:p-4">

          <iframe
            title="Article appearance preview"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            sandbox=""
            srcDoc={previewDocument}
            className={`h-full border border-pencil bg-paper ${
              device === "mobile"
                ? "w-full max-w-[390px]"
                : "w-full"
            }`}
          />

        </div>

      </div>
    </dialog>
  );
}

