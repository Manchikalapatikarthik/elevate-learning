
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");

const ROOT = process.cwd();
const APPLY = process.argv.includes("--apply");

const planned = new Map();

/* ==========================================
   FILE HELPERS
========================================== */

function read(file) {
  return fs
    .readFileSync(path.join(ROOT, file), "utf8")
    .replace(/\r\n/g, "\n");
}

function replaceOnce(code, before, after, file) {
  const first = code.indexOf(before);

  if (
    first === -1 ||
    first !== code.lastIndexOf(before)
  ) {
    throw new Error(
      "Unable to identify code in " +
      file +
      "\nExpected: " +
      before.slice(0, 180)
    );
  }

  return code.replace(before, () => after);
}

function replacePattern(code, pattern, replacement, file) {
  if (!pattern.test(code)) {
    throw new Error(
      "Expected code pattern not found in " + file
    );
  }

  return code.replace(pattern, replacement);
}

/* ==========================================
   CUSTOM EDITOR COMPONENTS
========================================== */

const extras = String.raw`"use client";

import { useEffect, useRef, useState } from "react";
import { Node, Extension, mergeAttributes } from "@tiptap/core";
import ImageExtension from "@tiptap/extension-image";
import katex from "katex";
import { X } from "lucide-react";

/* ==========================================
   IMAGE CAPTIONS AND ALIGNMENT
========================================== */

export const StudioImage = ImageExtension.extend({

  addAttributes() {
    return {
      ...this.parent?.(),

      alignment: {
        default: "center",
        rendered: false,
      },

      caption: {
        default: "",
        rendered: false,
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "figure[data-image-align]",
        priority: 70,

        getAttrs: (element) => {
          const figure = element as HTMLElement;
          const image = figure.querySelector("img");

          if (!image) return false;

          const align =
            figure.getAttribute("data-image-align");

          return {
            src: image.getAttribute("src"),
            alt: image.getAttribute("alt"),
            title: image.getAttribute("title"),

            width:
              Number(image.getAttribute("width")) || null,

            height:
              Number(image.getAttribute("height")) || null,

            alignment:
              align === "left" || align === "right"
                ? align
                : "center",

            caption:
              figure.querySelector("figcaption")
                ?.textContent || "",
          };
        },
      },

      ...(this.parent?.() || []),
    ];
  },

  renderHTML({ node, HTMLAttributes }) {
    const align =
      node.attrs.alignment === "left" ||
      node.attrs.alignment === "right"
        ? node.attrs.alignment
        : "center";

    const caption =
      String(node.attrs.caption || "");

    const attrs = mergeAttributes(
      this.options.HTMLAttributes,
      HTMLAttributes
    );

    if (caption) {
      return [
        "figure",
        { "data-image-align": align },

        ["img", attrs],

        ["figcaption", {}, caption],
      ];
    }

    return [
      "figure",
      { "data-image-align": align },

      ["img", attrs],
    ];
  },
});

/* ==========================================
   TECHNICAL CALLOUT BLOCKS
========================================== */

const calloutTypes = [
  "note",
  "tip",
  "important",
  "warning",
  "formula",
];

function validCallout(value: string | null) {
  return value && calloutTypes.includes(value)
    ? value
    : "note";
}

export const TechnicalCallout = Node.create({
  name: "technicalCallout",

  group: "block",

  content: "block+",

  defining: true,

  addAttributes() {
    return {
      kind: {
        default: "note",

        parseHTML: (element) =>
          validCallout(
            element.getAttribute("data-callout")
          ),

        renderHTML: (attributes) => ({
          "data-callout": validCallout(
            attributes.kind
          ),
        }),
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "div[data-callout]",
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", HTMLAttributes, 0];
  },
});

/* ==========================================
   TABLE CELL BACKGROUND COLOUR
========================================== */

export const StudioTableColors = Extension.create({
  name: "studioTableColors",

  addGlobalAttributes() {
    return [
      {
        types: ["tableCell", "tableHeader"],

        attributes: {
          backgroundColor: {
            default: null,

            parseHTML: (element) =>
              element.style.backgroundColor || null,

            renderHTML: (attributes) => {
              if (!attributes.backgroundColor) {
                return {};
              }

              return {
                style:
                  "background-color: " +
                  attributes.backgroundColor,
              };
            },
          },
        },
      },
    ];
  },
});

/* ==========================================
   ARTICLE TEMPLATES
========================================== */

export const articleTemplates = [
  {
    name: "Concept explanation",

    content:
      "<h2>Introduction</h2><p></p>" +
      "<h2>Fundamental principles</h2><p></p>" +
      "<h2>Working mechanism</h2><p></p>" +
      "<h2>Practical applications</h2><p></p>" +
      "<h2>Key takeaways</h2><p></p>",
  },

  {
    name: "Technical tutorial",

    content:
      "<h2>Introduction</h2><p></p>" +
      "<h2>Prerequisites</h2><ul><li><p></p></li></ul>" +
      "<h2>Step-by-step implementation</h2><p></p>" +
      "<h2>Testing and results</h2><p></p>" +
      "<h2>Troubleshooting</h2><p></p>" +
      "<h2>Conclusion</h2><p></p>",
  },

  {
    name: "Engineering project",

    content:
      "<h2>Problem statement</h2><p></p>" +
      "<h2>Proposed solution</h2><p></p>" +
      "<h2>Components and architecture</h2><p></p>" +
      "<h2>Implementation</h2><p></p>" +
      "<h2>Results and discussion</h2><p></p>" +
      "<h2>Limitations and future scope</h2><p></p>",
  },

  {
    name: "Research insight",

    content:
      "<h2>Background</h2><p></p>" +
      "<h2>Research problem</h2><p></p>" +
      "<h2>Methodology</h2><p></p>" +
      "<h2>Findings</h2><p></p>" +
      "<h2>Discussion and limitations</h2><p></p>" +
      "<h2>Conclusion</h2><p></p>" +
      "<h2>References</h2><ol><li><p></p></li></ol>",
  },
];

/* ==========================================
   LIVE EQUATION BUILDER
========================================== */

export type EquationRequest = {
  latex: string;
  block: boolean;
  position?: number;
};

export function EquationBuilder({
  request,
  onApply,
  onClose,
}: {
  request: EquationRequest;
  onApply: (latex: string) => void;
  onClose: () => void;
}) {

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [latex, setLatex] =
    useState(request.latex);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  let rendered = "";
  let error = "";

  if (latex.trim()) {
    try {
      if (latex.length > 5000) {
        throw new Error("Equation is too long.");
      }

      rendered = katex.renderToString(
        latex,
        {
          displayMode: request.block,
          output: "mathml",
          throwOnError: true,
          trust: false,
          maxExpand: 200,
          maxSize: 20,
        }
      );

    } catch {
      error = "Invalid equation syntax.";
    }
  }

  const symbols = [
    { label: "Fraction", value: "\\frac{a}{b}" },
    { label: "Square root", value: "\\sqrt{x}" },
    { label: "Integral", value: "\\int_a^b" },
    { label: "Summation", value: "\\sum_{n=1}^{N}" },
    { label: "Power", value: "x^{2}" },
    { label: "Subscript", value: "x_{n}" },
    { label: "Omega", value: "\\omega" },
    { label: "Pi", value: "\\pi" },
    { label: "Infinity", value: "\\infty" },
    { label: "Matrix", value: "\\begin{bmatrix}a&b\\\\c&d\\end{bmatrix}" },
  ];

  function apply() {
    if (!rendered || error) return;

    onApply(latex.trim());
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="equation-builder-title"
      className="fixed inset-0 m-auto max-h-[90dvh] w-[94vw] max-w-[720px] overflow-y-auto border border-pencil bg-paper p-5 text-ink backdrop:bg-black/60 sm:p-8"
    >

      <div className="flex items-start justify-between gap-4">

        <div>

          <p className="elevit-label text-terracotta">
            Engineering tools
          </p>

          <h2
            id="equation-builder-title"
            className="mt-2 font-editorial text-3xl font-bold"
          >
            Equation builder.
          </h2>

          <p className="mt-2 text-xs text-graphite">
            {request.block
              ? "Standalone equation"
              : "Inline equation"}
          </p>

        </div>

        <button
          type="button"
          aria-label="Close equation builder"
          onClick={() => dialogRef.current?.close()}
          className="min-h-11 min-w-11"
        >
          <X size={22} className="mx-auto" />
        </button>

      </div>

      <div className="my-6 flex flex-wrap gap-2">

        {symbols.map((symbol) => (

          <button
            type="button"
            key={symbol.label}
            onClick={() =>
              setLatex((current) =>
                current + " " + symbol.value
              )
            }
            className="min-h-11 border border-pencil bg-ivory px-3 text-xs hover:text-terracotta"
          >
            {symbol.label}
          </button>

        ))}

      </div>

      <label
        htmlFor="equation-source"
        className="elevit-label"
      >
        LaTeX expression
      </label>

      <textarea
        id="equation-source"
        autoFocus
        value={latex}
        onChange={(event) =>
          setLatex(event.target.value)
        }
        onKeyDown={(event) => {
          if (
            (event.ctrlKey || event.metaKey) &&
            event.key === "Enter"
          ) {
            event.preventDefault();
            apply();
          }
        }}
        maxLength={5000}
        rows={5}
        spellCheck={false}
        className="mt-3 w-full border border-pencil bg-ivory p-4 font-mono text-sm"
      />

      <p className="mb-3 mt-6 elevit-label">
        Live preview
      </p>

      <div className="min-h-[120px] overflow-x-auto border border-pencil bg-ivory p-6 text-center">

        {error ? (

          <p role="alert" className="text-sm text-terracotta">
            {error}
          </p>

        ) : rendered ? (

          <div
            className="text-xl"
            dangerouslySetInnerHTML={{
              __html: rendered,
            }}
          />

        ) : (

          <p className="text-sm text-graphite">
            Enter an equation to preview it.
          </p>

        )}

      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

        <p className="text-xs text-graphite">
          Ctrl + Enter to apply
        </p>

        <button
          type="button"
          onClick={apply}
          disabled={!rendered || Boolean(error)}
          className="elevit-primary disabled:opacity-40"
        >
          {request.position !== undefined
            ? "Update equation"
            : "Insert equation"}
        </button>

      </div>

    </dialog>
  );
}

/* ==========================================
   HTML SOURCE EDITOR
========================================== */

export function StudioSourceEditor({
  html,
  onApply,
  onClose,
}: {
  html: string;
  onApply: (source: string) => void;
  onClose: () => void;
}) {

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const [source, setSource] =
    useState(html);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="studio-source-title"
      className="fixed inset-0 m-auto max-h-[92dvh] w-[95vw] max-w-[1100px] overflow-y-auto border border-pencil bg-paper p-5 text-ink backdrop:bg-black/60 sm:p-8"
    >

      <div className="flex justify-between gap-4">

        <div>

          <p className="elevit-label text-terracotta">
            Advanced editing
          </p>

          <h2
            id="studio-source-title"
            className="mt-3 font-editorial text-3xl font-bold"
          >
            HTML source.
          </h2>

        </div>

        <button
          type="button"
          aria-label="Close source editor"
          onClick={() => dialogRef.current?.close()}
          className="min-h-11 min-w-11"
        >
          <X size={22} className="mx-auto" />
        </button>

      </div>

      <p className="my-5 text-sm leading-7 text-graphite">
        Edit the supported article HTML. Scripts, unsafe
        elements and unsupported editor formatting will
        be removed or normalized when applied.
      </p>

      <textarea
        aria-label="Article HTML source"
        value={source}
        onChange={(event) =>
          setSource(event.target.value)
        }
        spellCheck={false}
        maxLength={500000}
        className="h-[52dvh] min-h-[240px] w-full resize-y border border-pencil bg-[#22241F] p-5 font-mono text-sm leading-7 text-[#F6F3EA]"
      />

      <div className="mt-5 flex flex-wrap justify-end gap-3">

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="elevit-secondary"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => {
            if (
              window.confirm(
                "Apply this HTML to your writing canvas? Unsupported formatting may be removed."
              )
            ) {
              onApply(source);
            }
          }}
          className="elevit-primary"
        >
          Apply HTML
        </button>

      </div>

    </dialog>
  );
}
`;

/* ==========================================
   EDITOR FUNCTIONS
========================================== */

const editorFunctions = String.raw`
  function insertEquation(block: boolean) {
    if (!editor || locked) return;

    setEquation({
      block,
      latex: block ? "\\frac{V}{R}" : "V=IR",
    });
  }

  function applyEquation(latex: string) {
    if (!editor || !equation || locked) return;

    const chain = editor.chain();

    let success = false;

    if (equation.position !== undefined) {
      const node = editor.state.doc.nodeAt(
        equation.position
      );

      if (
        !node ||
        node.type.name !== (
          equation.block
            ? "blockMath"
            : "inlineMath"
        )
      ) {
        setMessage(
          "Equation position changed. Reopen the equation."
        );

        setEquation(null);
        return;
      }

      chain.setNodeSelection(equation.position);

      success = equation.block
        ? chain.updateBlockMath({ latex }).run()
        : chain.updateInlineMath({ latex }).run();

    } else {
      success = equation.block
        ? chain.insertBlockMath({ latex }).run()
        : chain.insertInlineMath({ latex }).run();
    }

    setEquation(null);

    if (!success) {
      setMessage("Unable to apply equation.");
    }

    editor.commands.focus();
  }

  function editImageCaption() {
    if (!editor || !editor.isActive("image")) return;

    const current =
      editor.getAttributes("image").caption || "";

    const caption = window.prompt(
      "Image caption:",
      current
    );

    if (caption === null) return;

    editor.chain().focus().updateAttributes(
      "image",
      {
        caption: caption.slice(0, 300),
      }
    ).run();
  }

  function alignImage(
    alignment: "left" | "center" | "right"
  ) {
    editor?.chain().focus().updateAttributes(
      "image",
      { alignment }
    ).run();
  }

  function insertCallout(kind: string) {
    if (!editor || !kind || locked) return;

    editor.chain().focus().insertContent({
      type: "technicalCallout",
      attrs: { kind },
      content: [
        { type: "paragraph" },
      ],
    }).run();
  }

  function insertReferences() {
    if (!editor || locked) return;

    editor.commands.insertContentAt(
      editor.state.doc.content.size,
      "<h2>References</h2><ol><li><p></p></li></ol>"
    );

    editor.commands.focus("end");
  }

  function insertCitation() {
    if (!editor || locked) return;

    const input = window.prompt(
      "Enter the reference number:",
      "1"
    );

    if (input === null) return;

    if (!/^[1-9][0-9]{0,2}$/.test(input.trim())) {
      setMessage(
        "Enter a reference number between 1 and 999."
      );

      return;
    }

    editor.chain().focus().insertContent(
      "[" + input.trim() + "]"
    ).run();
  }

  function applyTemplate(name: string) {
    if (!editor || locked) return;

    const template = articleTemplates.find(
      (item) => item.name === name
    );

    if (!template) return;

    if (
      !editor.isEmpty &&
      !window.confirm(
        "Replace your current article body with this template?"
      )
    ) {
      return;
    }

    editor.commands.setContent(
      template.content,
      { emitUpdate: true }
    );

    setMessage("Article template applied.");
  }

  function applySource(source: string) {
    if (!editor || locked) return;

    const safeHtml = DOMPurify.sanitize(source, {
      FORBID_TAGS: [
        "script",
        "iframe",
        "object",
        "embed",
        "form",
        "style",
        "meta",
        "link",
        "base",
      ],

      ALLOW_DATA_ATTR: true,
    });

    try {
      editor.commands.setContent(
        safeHtml,
        { emitUpdate: true }
      );

      setSourceOpen(false);

      setMessage(
        "HTML applied. Review the normalized article before saving."
      );

    } catch {
      setMessage(
        "Unable to parse the supplied HTML."
      );
    }
  }
`;

/* ==========================================
   ADDITIONAL TOOLBAR
========================================== */

const additionalToolbar = String.raw`
                    {/* ADVANCED EDITORIAL TOOLS */}

                    <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-pencil pt-2">

                      <span className="px-2 font-technical text-xs text-terracotta">
                        EDITORIAL
                      </span>

                      <select
                        aria-label="Insert technical callout"
                        value=""
                        onChange={(event) =>
                          insertCallout(event.target.value)
                        }
                        className="min-h-11 border border-pencil bg-ivory px-2 text-xs"
                      >
                        <option value="">Callout</option>
                        <option value="note">Note</option>
                        <option value="tip">Tip</option>
                        <option value="important">Important</option>
                        <option value="warning">Warning</option>
                        <option value="formula">Formula</option>
                      </select>

                      <select
                        aria-label="Article templates"
                        value=""
                        onChange={(event) =>
                          applyTemplate(event.target.value)
                        }
                        className="min-h-11 border border-pencil bg-ivory px-2 text-xs"
                      >
                        <option value="">
                          Article templates
                        </option>

                        {articleTemplates.map((template) => (
                          <option
                            key={template.name}
                            value={template.name}
                          >
                            {template.name}
                          </option>
                        ))}

                      </select>

                      <button
                        type="button"
                        onMouseDown={(event) =>
                          event.preventDefault()
                        }
                        onClick={insertCitation}
                        className="min-h-11 border border-pencil bg-ivory px-3 text-xs"
                      >
                        [1] Citation
                      </button>

                      <button
                        type="button"
                        onClick={insertReferences}
                        className="min-h-11 border border-pencil bg-ivory px-3 text-xs"
                      >
                        References
                      </button>

                      <button
                        type="button"
                        onClick={() => setSourceOpen(true)}
                        className="min-h-11 border border-pencil bg-ivory px-3 font-mono text-xs"
                      >
                        HTML
                      </button>

                    </div>

                    {editor.isActive("table") && (

                      <div className="mt-2 flex flex-wrap items-center gap-3 border-t border-pencil pt-2">

                        <label className="flex min-h-11 items-center gap-2 text-xs">

                          Cell colour

                          <input
                            type="color"
                            aria-label="Table cell background"
                            defaultValue="#FFE9A3"
                            onChange={(event) =>
                              editor.chain().focus()
                                .setCellAttribute(
                                  "backgroundColor",
                                  event.target.value
                                ).run()
                            }
                            className="h-8 w-10 cursor-pointer"
                          />

                        </label>

                        <button
                          type="button"
                          onMouseDown={(event) =>
                            event.preventDefault()
                          }
                          onClick={() =>
                            editor.chain().focus()
                              .setCellAttribute(
                                "backgroundColor",
                                null
                              ).run()
                          }
                          className="min-h-11 border border-pencil px-3 text-xs"
                        >
                          Clear cell colour
                        </button>

                      </div>

                    )}

                    {editor.isActive("image") && (

                      <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-pencil pt-2">

                        {(["left", "center", "right"] as const).map(
                          (alignment) => (

                            <button
                              key={alignment}
                              type="button"
                              onMouseDown={(event) =>
                                event.preventDefault()
                              }
                              onClick={() =>
                                alignImage(alignment)
                              }
                              className="min-h-11 border border-pencil bg-ivory px-3 text-xs capitalize"
                            >
                              {alignment}
                            </button>

                          )
                        )}

                        <button
                          type="button"
                          onMouseDown={(event) =>
                            event.preventDefault()
                          }
                          onClick={editImageCaption}
                          className="min-h-11 border border-pencil bg-ivory px-3 text-xs"
                        >
                          Image caption
                        </button>

                      </div>

                    )}

`;

/* ==========================================
   MODALS
========================================== */

const dialogs = String.raw`
      {equation && (
        <EquationBuilder
          request={equation}
          onApply={applyEquation}
          onClose={() => setEquation(null)}
        />
      )}

      {sourceOpen && editor && (
        <StudioSourceEditor
          html={editor.getHTML()}
          onApply={applySource}
          onClose={() => setSourceOpen(false)}
        />
      )}

`;

/* ==========================================
   SHARED ARTICLE STYLES
========================================== */

const rules = [
  [
    ["figure[data-image-align]"],
    `
      display: flex;
      flex-direction: column;
      margin: 28px 0;
      gap: 10px;
      max-width: 100%;
    `,
  ],

  [
    ['figure[data-image-align="left"]'],
    `align-items: flex-start;`,
  ],

  [
    ['figure[data-image-align="center"]'],
    `align-items: center;`,
  ],

  [
    ['figure[data-image-align="right"]'],
    `align-items: flex-end;`,
  ],

  [
    ["figure[data-image-align] > img"],
    `
      max-width: 100%;
      height: auto;
      margin: 0;
    `,
  ],

  [
    ["figure[data-image-align] > figcaption"],
    `
      color: #6B6A61;
      font-size: 13px;
      line-height: 1.6;
    `,
  ],

  [
    ["div[data-callout]"],
    `
      --callout-accent: #3566A2;
      background: #E9EFF5;
      border-left: 4px solid var(--callout-accent);
      padding: 18px 22px;
      margin: 25px 0;
    `,
  ],

  [
    ["div[data-callout]::before"],
    `
      display: block;
      content: attr(data-callout);
      color: var(--callout-accent);
      font-size: 11px;
      font-family: monospace;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      margin-bottom: 10px;
    `,
  ],

  [
    ["div[data-callout] > p:last-child"],
    `margin-bottom: 0;`,
  ],

  [
    ['div[data-callout="tip"]'],
    `
      --callout-accent: #52745B;
      background: #E6EDE3;
    `,
  ],

  [
    ['div[data-callout="important"]'],
    `
      --callout-accent: #795F91;
      background: #EEE8F3;
    `,
  ],

  [
    ['div[data-callout="warning"]'],
    `
      --callout-accent: #AD493A;
      background: #F4E5DD;
    `,
  ],

  [
    ['div[data-callout="formula"]'],
    `
      --callout-accent: #936B38;
      background: #F5EDD9;
    `,
  ],
];

const previewCss = rules
  .map(([selectors, body]) =>
    selectors.join(", ") +
    " {\n" + body.trim() + "\n}"
  )
  .join("\n\n");

const moduleCss = rules
  .map(([selectors, body]) =>
    selectors
      .map((selector) =>
        ".content :global(" + selector + ")"
      )
      .join(",\n") +
    " {\n" + body.trim() + "\n}"
  )
  .join("\n\n");

/* ==========================================
   PREPARE UPGRADE
========================================== */

try {

  const extrasFile =
    "src/app/components/StudioExtras.tsx";

  if (fs.existsSync(path.join(ROOT, extrasFile))) {
    throw new Error(
      "StudioExtras already exists. Upgrade may already be installed."
    );
  }

  if (
    !fs.existsSync(
      path.join(ROOT, "src/lib/journalTechnical.ts")
    )
  ) {
    throw new Error(
      "Complete the previous technical upgrade first."
    );
  }

  for (const pkg of [
    "@tiptap/core",
    "@tiptap/extension-image",
    "katex",
    "dompurify",
  ]) {
    require.resolve(pkg, {
      paths: [ROOT],
    });
  }

  planned.set(extrasFile, extras);

  /* ==========================================
     UPDATE ARTICLE EDITOR
  ========================================== */

  const editorFile =
    "src/app/admin/journal/new/page.tsx";

  let code = read(editorFile);

  code = replaceOnce(
    code,

    'import ImageExtension from "@tiptap/extension-image";',

    `import DOMPurify from "dompurify";

import {
  StudioImage,
  TechnicalCallout,
  StudioTableColors,
  EquationBuilder,
  StudioSourceEditor,
  articleTemplates,
} from "../../../components/StudioExtras";

import type {
  EquationRequest,
} from "../../../components/StudioExtras";`,

    editorFile
  );

  code = replaceOnce(
    code,

    "ImageExtension.configure({",

    "StudioImage.configure({",

    editorFile
  );

  code = replaceOnce(
    code,

    "      TextStyle,",

    "      TechnicalCallout,\n" +
    "      StudioTableColors,\n" +
    "      TextStyle,",

    editorFile
  );

  /* REMOVE OLD EQUATION PROMPT */

  code = replacePattern(
    code,

    /function editEquationAt\([\s\S]*?\n}\n/,

    "",

    editorFile
  );

  code = replaceOnce(
    code,

    "  const mathEditorRef = useRef<Editor | null>(null);",

    `  const mathEditorRef = useRef<Editor | null>(null);

  const [equation, setEquation] =
    useState<EquationRequest | null>(null);

  const [sourceOpen, setSourceOpen] =
    useState(false);`,

    editorFile
  );

  /* UPDATE INLINE AND BLOCK EQUATION CLICKS */

  for (const block of [false, true]) {

    const pattern = new RegExp(
      'editEquationAt\\(\\s*' +
      'mathEditorRef\\.current,\\s*' +
      'pos,\\s*' +
      'String\\(node\\.attrs\\.latex \\|\\| ""\\),\\s*' +
      block +
      '\\s*\\)'
    );

    code = replacePattern(
      code,

      pattern,

      `mathEditorRef.current?.isEditable &&
            setEquation({
              latex: String(node.attrs.latex || ""),
              position: pos,
              block: ${block},
            })`,

      editorFile
    );
  }

  code = code.replace(
    /^\s*validLatex,\s*$/m,
    ""
  );

  /* REPLACE EQUATION INSERTION FUNCTION */

  code = replacePattern(
    code,

    /  function insertEquation\(block: boolean\) \{[\s\S]*?\n  \}\n/,

    () => editorFunctions,

    editorFile
  );

  /* INSERT ADVANCED TOOLBAR */

  code = replaceOnce(
    code,

    "{/* CONTEXTUAL TABLE TOOLS */}",

    additionalToolbar +
      "{/* CONTEXTUAL TABLE TOOLS */}",

    editorFile
  );

  /* MAKE TOOLBAR STICKY ON DESKTOP */

  code = replaceOnce(
    code,

    'className="border-b border-pencil bg-[#F0EDE4] p-2"',

    'className="border-b border-pencil bg-[#F0EDE4] p-2 xl:sticky xl:top-[100px] xl:z-20"',

    editorFile
  );

  /* DISPLAY ZERO READING TIME FOR EMPTY ARTICLES */

  code = replacePattern(
    code,

    /const readingTime = Math\.max\(\s*1,\s*Math\.ceil\(wordCount \/ 200\)\s*\);/,

    "const readingTime = wordCount === 0\n" +
      "    ? 0\n" +
      "    : Math.ceil(wordCount / 200);",

    editorFile
  );

  /* ADD EQUATION AND HTML DIALOGS */

  code = replaceOnce(
    code,

    "{/* ARTICLE PREVIEW */}",

    dialogs + "{/* ARTICLE PREVIEW */}",

    editorFile
  );

  planned.set(editorFile, code);

  /* ==========================================
     PRESERVE NEW HTML ATTRIBUTES
  ========================================== */

  for (const file of [
    "src/app/api/admin/articles/route.ts",
    "src/app/blog/[slug]/page.tsx",
  ]) {

    let sanitizer = read(file);

    sanitizer = replaceOnce(
      sanitizer,

      'div: ["data-type", "data-latex"],',

      'div: ["data-type", "data-latex", "data-callout"],\n' +
      '      figure: ["data-image-align"],',

      file
    );

    planned.set(file, sanitizer);
  }

  /* ==========================================
     UPDATE ARTICLE READER STYLES
  ========================================== */

  const cssFile =
    "src/app/components/ArticleReading.module.css";

  planned.set(
    cssFile,

    read(cssFile) +
      "\n\n/* ELEVIT ADVANCED STUDIO */\n\n" +
      moduleCss +
      "\n"
  );

  /* ==========================================
     UPDATE ARTICLE PREVIEW
  ========================================== */

  const previewFile =
    "src/app/components/StudioPreview.tsx";

  let preview = read(previewFile);

  preview = replaceOnce(
    preview,

    "@media (max-width: 500px) {",

    previewCss +
      "\n\n  @media (max-width: 500px) {",

    previewFile
  );

  planned.set(previewFile, preview);

} catch (error) {

  console.error("\nUPGRADE STOPPED");
  console.error(error.message);
  console.error("No source files were modified.");

  process.exit(1);
}

/* ==========================================
   DISPLAY UPGRADE PLAN
========================================== */

console.log(
  "\nELEVIT FINAL EDITORIAL STUDIO UPGRADE"
);

console.log(
  "====================================="
);

for (const [file] of planned) {

  const exists =
    fs.existsSync(path.join(ROOT, file));

  console.log(
    (exists ? "UPDATE: " : "CREATE: ") + file
  );
}

console.log(
  "\nFiles planned: " + planned.size
);

/* ==========================================
   DRY RUN
========================================== */

if (!APPLY) {
  console.log("\nDRY RUN COMPLETE.");
  console.log("No source files were modified.");
  console.log("Use --apply after reviewing.");

  process.exit(0);
}

/* ==========================================
   BACKUP
========================================== */

const backup = fs.mkdtempSync(
  path.join(
    os.tmpdir(),
    "elevit-final-studio-"
  )
);

const createdFiles = [];

try {

  for (const [file] of planned) {
    const original =
      path.join(ROOT, file);

    if (!fs.existsSync(original)) {
      createdFiles.push(file);
      continue;
    }

    const destination =
      path.join(backup, file);

    fs.mkdirSync(
      path.dirname(destination),
      { recursive: true }
    );

    fs.copyFileSync(
      original,
      destination
    );
  }

  fs.writeFileSync(
    path.join(backup, "created-files.json"),

    JSON.stringify(
      createdFiles,
      null,
      2
    )
  );

} catch (error) {
  console.error("Backup failed.");
  console.error(error.message);
  process.exit(1);
}

console.log("\nBackup: " + backup);

/* ==========================================
   APPLY UPGRADE
========================================== */

try {

  for (const [file, content] of planned) {

    const destination =
      path.join(ROOT, file);

    fs.mkdirSync(
      path.dirname(destination),
      { recursive: true }
    );

    fs.writeFileSync(
      destination,
      content,
      "utf8"
    );

    console.log("Updated: " + file);
  }

} catch (error) {

  console.error("Upgrade interrupted.");
  console.error(error.message);

  try {

    for (const [file] of planned) {
      const destination =
        path.join(ROOT, file);

      if (createdFiles.includes(file)) {
        if (fs.existsSync(destination)) {
          fs.unlinkSync(destination);
        }

      } else {

        fs.copyFileSync(
          path.join(backup, file),
          destination
        );
      }
    }

    console.log("Original source files restored.");

  } catch (restoreError) {
    console.error("Automatic restoration failed.");
    console.error(restoreError.message);
    console.error("Restore from: " + backup);
  }

  process.exit(1);
}

/* ==========================================
   COMPLETE
========================================== */

console.log("\nEDITORIAL STUDIO UPGRADE COMPLETE");

console.log("Live equation builder added.");
console.log("Image captions and alignment added.");
console.log("Technical callout blocks added.");
console.log("Article templates added.");
console.log("Citation and reference tools added.");
console.log("HTML source editor added.");
console.log("Table cell colours added.");
console.log("Desktop sticky toolbar added.");

console.log("\nBackup: " + backup);

console.log("Run npx tsc --noEmit next.");

console.log("No Firestore articles were modified.");
