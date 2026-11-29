import katex from "katex";

import {
  common,
  createLowlight,
} from "lowlight";

import {
  toHtml,
} from "hast-util-to-html";

export const journalLowlight =
  createLowlight(common);

export const codeLanguages = [
  { value: "", label: "Auto detect" },
  { value: "plaintext", label: "Plain text" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++ / Arduino" },
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "java", label: "Java" },
  { value: "bash", label: "Bash" },
  { value: "json", label: "JSON" },
  { value: "xml", label: "HTML / XML" },
  { value: "css", label: "CSS" },
  { value: "sql", label: "SQL" },
];

/* ==========================================
   VALIDATE LATEX EQUATIONS
========================================== */

export function validLatex(latex: string) {
  if (
    !latex.trim() ||
    latex.length > 5000
  ) {
    return false;
  }

  try {
    katex.renderToString(latex, {
      throwOnError: true,
      trust: false,
      maxExpand: 200,
      maxSize: 20,
      output: "mathml",
    });

    return true;

  } catch {
    return false;
  }
}

/* ==========================================
   RENDER EQUATIONS AND CODE BLOCKS

   Input must already be sanitized.
========================================== */

export function renderTechnicalContent(
  root: ParentNode
) {
  const mathNodes =
    root.querySelectorAll<HTMLElement>(
      '[data-type="inline-math"][data-latex], ' +
      '[data-type="block-math"][data-latex]'
    );

  for (const node of mathNodes) {
    const latex =
      node.getAttribute("data-latex") || "";

    const block =
      node.getAttribute("data-type") ===
      "block-math";

    if (!validLatex(latex)) {
      node.textContent =
        latex || "Invalid equation";

      continue;
    }

    try {
      node.innerHTML =
        katex.renderToString(latex, {
          displayMode: block,
          output: "mathml",
          throwOnError: true,
          trust: false,
          maxExpand: 200,
          maxSize: 20,
        });

      node.classList.add(
        block
          ? "journal-math-block"
          : "journal-math-inline"
      );

    } catch {
      node.textContent = latex;
    }
  }

  /* PROGRAMMING SYNTAX HIGHLIGHTING */

  const codeBlocks =
    root.querySelectorAll<HTMLElement>(
      "pre > code"
    );

  for (const block of codeBlocks) {
    const source =
      block.textContent || "";

    if (source.length > 30000) {
      continue;
    }

    const match = block.className.match(
      /(?:^|\s)language-([\w+-]+)/
    );

    const language = match?.[1] || "";

    if (language === "plaintext") {
      continue;
    }

    try {
      const tree = language
        ? journalLowlight.registered(language)
          ? journalLowlight.highlight(
              language,
              source
            )
          : null
        : journalLowlight.highlightAuto(
            source
          );

      if (!tree) continue;

      block.innerHTML = toHtml(tree);

    } catch {
      block.textContent = source;
    }
  }
}

/* ==========================================
   RENDER TECHNICAL CONTENT IN PREVIEWS
========================================== */

export function renderTechnicalPreview(
  safeHtml: string
) {
  if (typeof document === "undefined") {
    return safeHtml;
  }

  const template =
    document.createElement("template");

  template.innerHTML = safeHtml;

  renderTechnicalContent(
    template.content
  );

  return template.innerHTML;
}
