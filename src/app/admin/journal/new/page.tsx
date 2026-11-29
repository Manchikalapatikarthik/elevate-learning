
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  ChangeEvent,
  ReactNode,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  useEditor,
  EditorContent,
} from "@tiptap/react";

import StarterKit from "@tiptap/starter-kit";

import Mathematics from "@tiptap/extension-mathematics";

import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";

import type { Editor } from "@tiptap/react";

import {
  journalLowlight,
  codeLanguages,
  validLatex,
} from "@/lib/journalTechnical";

import ImageExtension from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";

import TextAlign from "@tiptap/extension-text-align";

import {
  TextStyle,
  Color,
  FontSize,
} from "@tiptap/extension-text-style";

import Highlight from "@tiptap/extension-highlight";
import Superscript from "@tiptap/extension-superscript";
import Subscript from "@tiptap/extension-subscript";

import { TableKit } from "@tiptap/extension-table";

import { useUploadThing } from "@/lib/uploadthing";

import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  Code,
  Eye,
  Globe,
  Highlighter,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Maximize,
  Minimize,
  Minus,
  Quote,
  Redo,
  RemoveFormatting,
  Save,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Table as TableIcon,
  Underline,
  Undo,
  Upload,
} from "lucide-react";

import StudioPreview from "../../../components/StudioPreview";

import styles from "../../../components/StudioEditor.module.css";

import readingStyles from "../../../components/ArticleReading.module.css";

/* ==========================================
   EDITORIAL CONFIGURATION
========================================== */

const categories = [
  "Embedded Systems",
  "VLSI",
  "IoT",
  "Artificial Intelligence",
  "Electronics",
  "Engineering",
  "Technology",
  "Research",
  "Computer Networks",
  "Programming",
  "Robotics",
  "Careers",
];

const initialForm = {
  title: "",
  slug: "",
  excerpt: "",
  category: "Engineering",
  author: "ELEVIT Editorial Team",
  tags: "",
  coverImage: "",
  seoTitle: "",
  metaDescription: "",
};

type ArticleForm = typeof initialForm;

type ArticleData = Omit<ArticleForm, "tags"> & {
  id: string;
  content: string;
  tags: string[];
  status: "draft" | "published";
};

type RecoveryData = {
  form: ArticleForm;
  html: string;
  savedAt: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 180)
    .replace(/-$/, "");
}

function isHttpsUrl(value: string) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function readRecovery(
  key: string
): RecoveryData | null {
  try {
    const raw = localStorage.getItem(key);

    if (!raw) return null;

    const data = JSON.parse(raw);

    if (
      !data.form ||
      typeof data.html !== "string" ||
      typeof data.savedAt !== "string"
    ) {
      return null;
    }

    const valid = Object.keys(initialForm).every(
      (key) => typeof data.form[key] === "string"
    );

    return valid ? data : null;

  } catch {
    return null;
  }
}

/* ==========================================
   TOOLBAR BUTTON
========================================== */

function Tool({
  label,
  children,
  active = false,
  disabled = false,
  onClick,
}: {
  label: string;
  children: ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      data-active={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={styles.toolbarButton}
    >
      {children}
    </button>
  );
}

function ToolDivider() {
  return (
    <span
      aria-hidden="true"
      className="mx-1 hidden h-7 w-px bg-pencil sm:block"
    />
  );
}

/* ==========================================
   MAIN ARTICLE EDITOR
========================================== */


function editEquationAt(
  editor: Editor | null,
  position: number,
  previousLatex: string,
  block: boolean
) {
  if (!editor?.isEditable) return;

  const input = window.prompt(
    "Edit LaTeX equation:",
    previousLatex
  );

  if (input === null) return;

  const latex = input.trim();

  if (!validLatex(latex)) {
    window.alert(
      "Invalid LaTeX equation. Check the syntax."
    );

    return;
  }

  const chain = editor
    .chain()
    .setNodeSelection(position);

  if (block) {
    chain
      .updateBlockMath({ latex })
      .focus()
      .run();

  } else {
    chain
      .updateInlineMath({ latex })
      .focus()
      .run();
  }
}

export default function NewArticlePage() {
  const router = useRouter();

  const coverInputRef =
    useRef<HTMLInputElement>(null);

  const contentInputRef =
    useRef<HTMLInputElement>(null);

  const mathEditorRef = useRef<Editor | null>(null);

  const baseline =
    useRef("");

  const [articleId, setArticleId] =
    useState("");

  const [originalSlug, setOriginalSlug] =
    useState("");

  const [originalStatus, setOriginalStatus] =
    useState<"draft" | "published">("draft");

  const [form, setForm] =
    useState<ArticleForm>(initialForm);

  const [html, setHtml] =
    useState("");

  const [ready, setReady] =
    useState(false);

  const [loadError, setLoadError] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [localStatus, setLocalStatus] =
    useState("");

  const [recovery, setRecovery] =
    useState<RecoveryData | null>(null);

  const [showPreview, setShowPreview] =
    useState(false);

  const [focusMode, setFocusMode] =
    useState(false);

  const recoveryKey =
    `elevit-studio-v1:${articleId || "new"}`;

  function setField<K extends keyof ArticleForm>(
    key: K,
    value: ArticleForm[K]
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  /* ==========================================
     TIPTAP EDITOR EXTENSIONS
  ========================================== */

  const editor = useEditor({
    immediatelyRender: false,

    shouldRerenderOnTransaction: true,

    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: {
          openOnClick: false,
          defaultProtocol: "https",
        },
      }),

      ImageExtension.configure({
        allowBase64: false,
      }),

      Placeholder.configure({
        placeholder:
          "Start writing your engineering article...",
      }),


      Mathematics.configure({
        katexOptions: {
          throwOnError: false,
          trust: false,
          maxExpand: 200,
          maxSize: 20,
          output: "mathml",
        },

        inlineOptions: {
          onClick: (node, pos) =>
            editEquationAt(
              mathEditorRef.current,
              pos,
              String(node.attrs.latex || ""),
              false
            ),
        },

        blockOptions: {
          onClick: (node, pos) =>
            editEquationAt(
              mathEditorRef.current,
              pos,
              String(node.attrs.latex || ""),
              true
            ),
        },
      }),

      CodeBlockLowlight.configure({
        lowlight: journalLowlight,

        enableTabIndentation: true,

        tabSize: 4,
      }),

      TextStyle,

      Color,

      FontSize,

      Highlight.configure({
        multicolor: true,
      }),

      Superscript,

      Subscript,

      TextAlign.configure({
        types: [
          "heading",
          "paragraph",
        ],
        alignments: [
          "left",
          "center",
          "right",
          "justify",
        ],
      }),

      TableKit.configure({
        table: {
          resizable: true,
        },
      }),
    ],

    content: "",

    editable: false,

    editorProps: {
      attributes: {
        class:
          `${readingStyles.content} ${styles.editor}`,

        "aria-label": "Article content editor",
      },
    },

    onUpdate: ({ editor }) => {
      setHtml(editor.getHTML());
    },
  });

  /* ==========================================
     EXISTING UPLOADTHING INTEGRATION
  ========================================== */

  const {
    startUpload: uploadCover,
    isUploading: isCoverUploading,
  } = useUploadThing("articleImageUploader", {

    onClientUploadComplete: (response) => {
      const url =
        response[0]?.serverData?.uploadedFileUrl;

      if (!url) {
        setMessage(
          "Upload completed but no URL was returned."
        );
        return;
      }

      setForm((current) => ({
        ...current,
        coverImage: url,
      }));

      setMessage(
        "Cover image uploaded successfully."
      );
    },

    onUploadError: (error) => {
      setMessage(error.message);
    },
  });

  const {
    startUpload: uploadContentImage,
    isUploading: isContentUploading,
  } = useUploadThing("articleImageUploader", {

    onClientUploadComplete: (response) => {
      const url =
        response[0]?.serverData?.uploadedFileUrl;

      if (!url) {
        setMessage(
          "Upload completed but no URL was returned."
        );
        return;
      }

      const inserted = editor
        ?.chain()
        .focus()
        .setImage({
          src: url,
          alt: "Article illustration",
        })
        .run();

      setMessage(
        inserted
          ? "Image inserted into the article."
          : "Image uploaded but could not be inserted."
      );
    },

    onUploadError: (error) => {
      setMessage(error.message);
    },
  });

  useEffect(() => {
    mathEditorRef.current = editor;

    return () => {
      mathEditorRef.current = null;
    };
  }, [editor]);

  const uploading =
    isCoverUploading ||
    isContentUploading;

  const locked =
    !ready ||
    saving ||
    Boolean(recovery);

  /* ==========================================
     LOAD ARTICLE AND VERIFY ADMIN SESSION
  ========================================== */

  useEffect(() => {
    if (!editor) return;

    let cancelled = false;

    async function loadArticle() {
      try {
        const params = new URLSearchParams(
          window.location.search
        );

        const id = params.get("id") || "";

        const response = await fetch(
          "/api/admin/articles",
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Unable to load workspace."
          );
        }

        if (cancelled || !editor) return;

        let nextForm = { ...initialForm };

        let content = "";

        setArticleId(id);

        if (id) {
          const article: ArticleData | undefined =
            (data.articles || []).find(
              (item: ArticleData) => item.id === id
            );

          if (!article) {
            throw new Error("Article not found.");
          }

          nextForm = {
            title: article.title || "",
            slug: article.slug || "",
            excerpt: article.excerpt || "",
            category: article.category || "Engineering",
            author: article.author || "ELEVIT Editorial Team",

            tags: Array.isArray(article.tags)
              ? article.tags.join(", ")
              : "",

            coverImage: article.coverImage || "",
            seoTitle: article.seoTitle || "",
            metaDescription: article.metaDescription || "",
          };

          content = article.content || "";

          setOriginalSlug(article.slug || "");

          setOriginalStatus(
            article.status === "published"
              ? "published"
              : "draft"
          );
        }

        editor.commands.setContent(
          content,
          { emitUpdate: false }
        );

        const loadedHtml = editor.getHTML();

        baseline.current = JSON.stringify({
          form: nextForm,
          html: loadedHtml,
        });

        setForm(nextForm);
        setHtml(loadedHtml);

        const savedRecovery = readRecovery(
          `elevit-studio-v1:${id || "new"}`
        );

        if (
          savedRecovery &&
          JSON.stringify({
            form: savedRecovery.form,
            html: savedRecovery.html,
          }) !== baseline.current
        ) {
          setRecovery(savedRecovery);
        }

        setReady(true);

      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load editor."
          );
        }
      }
    }

    void loadArticle();

    return () => {
      cancelled = true;
    };
  }, [editor]);

  useEffect(() => {
    editor?.setEditable(!locked);
  }, [editor, locked]);

  /* ==========================================
     AUTOMATIC LOCAL DRAFT RECOVERY

     Does not write to Firestore.
     Does not publish or unpublish anything.
  ========================================== */

  useEffect(() => {
    if (!ready || recovery || saving) return;

    const current = JSON.stringify({
      form,
      html,
    });

    function saveLocally() {
      try {
        if (current === baseline.current) {
          localStorage.removeItem(recoveryKey);

          setLocalStatus(
            "No unsaved changes"
          );

          return;
        }

        const draft: RecoveryData = {
          form,
          html,
          savedAt: new Date().toISOString(),
        };

        localStorage.setItem(
          recoveryKey,
          JSON.stringify(draft)
        );

        setLocalStatus(
          "Changes saved locally"
        );

      } catch {
        setLocalStatus(
          "Local recovery unavailable — save manually"
        );
      }
    }

    // Keep the most recent recovery copy.

    saveLocally();

  }, [
    form,
    html,
    ready,
    recovery,
    recoveryKey,
    saving,
  ]);

  function restoreRecovery() {
    if (!recovery || !editor) return;

    setForm(recovery.form);

    editor.commands.setContent(
      recovery.html,
      { emitUpdate: false }
    );

    setHtml(editor.getHTML());

    setRecovery(null);

    setMessage(
      "Unsaved changes restored from this browser."
    );
  }

  function discardRecovery() {
    if (
      !window.confirm(
        "Discard the locally recovered changes?"
      )
    ) {
      return;
    }

    try {
      localStorage.removeItem(recoveryKey);
    } catch {
      // Continue with the server version.
    }

    setRecovery(null);
  }

  /* ==========================================
     PROTECT UNSAVED CHANGES
  ========================================== */

  const hasUnsavedChanges =
    ready &&
    JSON.stringify({
      form,
      html,
    }) !== baseline.current;

  useEffect(() => {
    if (!hasUnsavedChanges || saving) return;

    function warnBeforeLeaving(
      event: BeforeUnloadEvent
    ) {
      event.preventDefault();
      event.returnValue = "";
    }

    window.addEventListener(
      "beforeunload",
      warnBeforeLeaving
    );

    return () => {
      window.removeEventListener(
        "beforeunload",
        warnBeforeLeaving
      );
    };

  }, [hasUnsavedChanges, saving]);

  /* ==========================================
     TITLE AND URL SLUG
  ========================================== */

  function updateTitle(value: string) {
    setForm((current) => ({
      ...current,

      title: value,

      // Do not automatically change existing
      // published article URLs.

      slug:
        !articleId &&
        (
          !current.slug ||
          current.slug === slugify(current.title)
        )
          ? slugify(value)
          : current.slug,
    }));
  }

  /* ==========================================
     LINK AND IMAGE INSERTION
  ========================================== */

  function addLink() {
    if (!editor) return;

    const previous =
      editor.getAttributes("link").href || "";

    const input = window.prompt(
      "Enter a link URL. Leave empty to remove.",
      previous
    );

    if (input === null) return;

    if (!input.trim()) {
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .unsetLink()
        .run();

      return;
    }

    const url = input.trim();

    if (
      !/^(https?:\/\/|mailto:)/i.test(url)
    ) {
      setMessage(
        "Use a valid HTTP, HTTPS or mailto link."
      );

      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url })
      .run();
  }

  function addImageByUrl() {
    if (!editor) return;

    const input = window.prompt(
      "Enter the HTTPS image URL:"
    );

    if (!input) return;

    const url = input.trim();

    if (!isHttpsUrl(url)) {
      setMessage(
        "Please enter a valid HTTPS image URL."
      );
      return;
    }

    const alt = window.prompt(
      "Describe this image for accessibility:",
      ""
    );

    if (alt === null) return;

    editor
      .chain()
      .focus()
      .setImage({
        src: url,
        alt,
      })
      .run();
  }

  function resizeImage(width: number) {
    editor
      ?.chain()
      .focus()
      .updateAttributes("image", {
        width,
        height: null,
      })
      .run();
  }

  function editImageAlt() {
    if (!editor) return;

    const currentAlt =
      editor.getAttributes("image").alt || "";

    const alt = window.prompt(
      "Image alternative text:",
      currentAlt
    );

    if (alt === null) return;

    editor
      .chain()
      .focus()
      .updateAttributes("image", {
        alt,
      })
      .run();
  }

  /* ==========================================
     FILE UPLOADS
  ========================================== */

  async function handleUpload(
    event: ChangeEvent<HTMLInputElement>,
    target: "cover" | "content"
  ) {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage(
        "Please select an image file."
      );
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setMessage(
        "The maximum image size is 8 MB."
      );
      return;
    }

    try {
      setMessage("Uploading image...");

      if (target === "cover") {
        await uploadCover([file]);
      } else {
        await uploadContentImage([file]);
      }
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Upload failed."
      );
    }
  }

  /* ==========================================
     INSERT TABLE
  ========================================== */


  function insertEquation(block: boolean) {
    if (!editor || locked) return;

    const input = window.prompt(
      block
        ? "Enter standalone LaTeX equation:"
        : "Enter inline LaTeX equation:",

      block
        ? "\\frac{V}{R}"
        : "V=IR"
    );

    if (input === null) return;

    const latex = input.trim();

    if (!validLatex(latex)) {
      setMessage(
        "Invalid LaTeX syntax. Check your equation."
      );

      return;
    }

    const chain = editor.chain().focus();

    const inserted = block
      ? chain.insertBlockMath({ latex }).run()
      : chain.insertInlineMath({ latex }).run();

    if (inserted) {
      setMessage(
        "Equation inserted. Click it to edit."
      );

    } else {
      setMessage(
        "Equation could not be inserted at this position."
      );
    }
  }

  function insertTable() {
    if (!editor) return;

    const rows = window.prompt(
      "Number of rows (including header):",
      "3"
    );

    if (rows === null) return;

    const columns = window.prompt(
      "Number of columns:",
      "3"
    );

    if (columns === null) return;

    const rowCount = Number(rows);
    const columnCount = Number(columns);

    if (
      !Number.isInteger(rowCount) ||
      !Number.isInteger(columnCount) ||
      rowCount < 2 ||
      rowCount > 30 ||
      columnCount < 2 ||
      columnCount > 10
    ) {
      setMessage(
        "Use 2–30 rows and 2–10 columns."
      );

      return;
    }

    editor
      .chain()
      .focus()
      .insertTable({
        rows: rowCount,
        cols: columnCount,
        withHeaderRow: true,
      })
      .run();
  }

  /* ==========================================
     WORD COUNT
  ========================================== */

  const articleText =
    editor?.getText().trim() || "";

  const wordCount = articleText
    ? articleText.split(/\s+/).length
    : 0;

  const readingTime = Math.max(
    1,
    Math.ceil(wordCount / 200)
  );

  /* ==========================================
     SAVE OR PUBLISH ARTICLE
  ========================================== */

  async function saveArticle(
    status: "draft" | "published"
  ) {
    if (!editor || locked || uploading) return;

    setMessage("");

    if (
      !form.title.trim() ||
      !form.slug.trim() ||
      !form.excerpt.trim() ||
      !form.category.trim() ||
      !form.author.trim() ||
      editor.isEmpty
    ) {
      setMessage(
        "Complete the title, slug, excerpt, author, category and article content."
      );

      return;
    }

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(
        form.slug
      )
    ) {
      setMessage(
        "The URL slug must use lowercase letters, numbers and hyphens only."
      );

      return;
    }

    if (
      form.coverImage &&
      !isHttpsUrl(form.coverImage)
    ) {
      setMessage(
        "The cover image requires a valid HTTPS URL."
      );

      return;
    }

    const tags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (
      tags.length > 15 ||
      tags.some((tag) => tag.length > 40)
    ) {
      setMessage(
        "Use at most 15 tags, each no longer than 40 characters."
      );
      return;
    }

    if (
      originalStatus === "published" &&
      originalSlug !== form.slug
    ) {
      if (
        !window.confirm(
          "Changing the slug may break the existing article URL. Continue?"
        )
      ) {
        return;
      }
    }

    if (
      originalStatus === "published" &&
      status === "draft"
    ) {
      if (
        !window.confirm(
          "Saving this published article as a draft will unpublish it. Continue?"
        )
      ) {
        return;
      }
    }

    if (status === "published") {
      if (
        !window.confirm(
          "Publish this article to the connected Firestore database? It may appear on the live ELEVIT website."
        )
      ) {
        return;
      }
    }

    setSaving(true);

    try {
      const content = editor.getHTML();

      const response = await fetch(
        articleId
          ? `/api/admin/articles?id=${encodeURIComponent(
              articleId
            )}`
          : "/api/admin/articles",

        {
          method: articleId
            ? "PATCH"
            : "POST",

          credentials: "include",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            ...form,
            tags,
            content,
            status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to save article."
        );
      }

      baseline.current = JSON.stringify({
        form,
        html: content,
      });

      try {
        localStorage.removeItem(recoveryKey);
      } catch {
        // The server save has already succeeded.
      }

      router.push("/admin/journal");
      router.refresh();

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to save article."
      );
    } finally {
      setSaving(false);
    }
  }

  /* ==========================================
     WORKSPACE LOADING STATE
  ========================================== */

  if (!ready) {
    return (
      <main className="elevit-paper flex min-h-screen items-center justify-center p-6">

        <div className="max-w-md text-center">

          <p className="elevit-label text-terracotta">
            ELEVIT Studio
          </p>

          <h1 className="mt-4 font-editorial text-4xl font-bold">

            {loadError
              ? "Unable to open workspace."
              : "Preparing your desk."}

          </h1>

          {loadError && (
            <>
              <p
                role="alert"
                className="mt-4 text-sm text-terracotta"
              >
                {loadError}
              </p>

              <Link
                href="/admin/login"
                className="elevit-primary mt-6"
              >
                Admin sign in
              </Link>

              <button
                type="button"
                onClick={() =>
                  window.location.reload()
                }
                className="elevit-secondary mt-4"
              >
                Retry
              </button>
            </>
          )}

          <Link
            href="/admin/journal"
            className="elevit-link mt-6"
          >
            Back to editorial desk
          </Link>

        </div>

      </main>
    );
  }

  /* ==========================================
     EDITOR INTERFACE
  ========================================== */

  return (
    <main className="elevit-paper min-h-screen">

      {/* TOP WORKSPACE BAR */}

      <header className="sticky top-0 z-30 border-b border-pencil bg-paper">

        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">

          <div>

            <Link
              href="/admin/journal"
              className="elevit-brand text-xl text-terracotta"
              onClick={(event) => {
                if (
                  (hasUnsavedChanges || recovery) &&
                  !window.confirm(
                    "Leave the editor? Unsaved changes are not published."
                  )
                ) {
                  event.preventDefault();
                }
              }}
            >
              ELEVIT Studio.
            </Link>

            <p
              role="status"
              className="mt-1 text-xs text-graphite"
            >
              {localStatus || "Editorial workspace"}
            </p>

          </div>

          <div className="flex flex-wrap items-center gap-2">

            <button
              type="button"
              disabled={locked || uploading}
              onClick={() => setShowPreview(true)}
              className="elevit-secondary"
            >
              <Eye size={16} />
              Preview
            </button>

            <button
              type="button"
              disabled={locked || uploading}
              onClick={() => saveArticle("draft")}
              className="elevit-secondary"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save draft"}
            </button>

            <button
              type="button"
              disabled={locked || uploading}
              onClick={() =>
                saveArticle("published")
              }
              className="elevit-primary"
            >
              <Globe size={16} />
              {originalStatus === "published"
                ? "Update publication"
                : "Publish"}
            </button>

          </div>

        </div>

      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-8">

        {/* WORKSPACE TITLE */}

        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

          <div>

            <Link
              href="/admin/journal"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
              onClick={(event) => {
                if (
                  (hasUnsavedChanges || recovery) &&
                  !window.confirm(
                    "Leave the editor? Unsaved changes are not published."
                  )
                ) {
                  event.preventDefault();
                }
              }}
            >
              <ArrowLeft size={16} />
              Editorial desk
            </Link>

            <h1 className="mt-3 font-editorial text-4xl font-bold tracking-tight sm:text-5xl">

              {articleId
                ? "Edit your story"
                : "Write something"}

              <span className="text-terracotta">.</span>

            </h1>

          </div>

          <button
            type="button"
            onClick={() =>
              setFocusMode((current) => !current)
            }
            className="elevit-secondary"
          >

            {focusMode
              ? <Minimize size={17} />
              : <Maximize size={17} />}

            {focusMode
              ? "Show settings"
              : "Focus mode"}

          </button>

        </div>

        {/* UNSAVED DRAFT RECOVERY */}

        {recovery && (
          <section className="mb-6 border border-terracotta bg-ivory p-5">

            <h2 className="font-editorial text-xl font-bold">
              Recover unsaved changes?
            </h2>

            <p className="mt-2 text-sm leading-6 text-graphite">
              A local copy was found from{" "}
              {new Date(
                recovery.savedAt
              ).toLocaleString("en-IN")}.
              Restore it or continue with the saved
              server version.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">

              <button
                type="button"
                onClick={restoreRecovery}
                className="elevit-primary"
              >
                Restore changes
              </button>

              <button
                type="button"
                onClick={discardRecovery}
                className="elevit-secondary"
              >
                Discard local copy
              </button>

            </div>

          </section>
        )}

        {/* STATUS MESSAGE */}

        {message && (
          <p
            role="status"
            className="mb-5 border border-pencil bg-ivory p-4 text-sm text-ink"
          >
            {message}
          </p>
        )}

        {uploading && (
          <p
            role="status"
            className="mb-5 text-sm text-terracotta"
          >
            Uploading image...
          </p>
        )}

        <fieldset
          disabled={locked}
          className="min-w-0"
        >

          <div className={`grid min-w-0 gap-7 ${
            focusMode
              ? "mx-auto max-w-[1000px]"
              : "xl:grid-cols-[minmax(0,1fr)_320px]"
          }`}>

            {/* MAIN WRITING AREA */}

            <section className="min-w-0 space-y-5">

              {/* TITLE AND EXCERPT */}

              <div className="border border-pencil bg-ivory p-5 sm:p-8">

                <label
                  htmlFor="article-title"
                  className="elevit-label text-terracotta"
                >
                  Article title
                </label>

                <textarea
                  id="article-title"
                  value={form.title}
                  maxLength={160}
                  rows={2}
                  onChange={(e) =>
                    updateTitle(e.target.value)
                  }
                  placeholder="Give your story a title..."
                  className="mt-4 w-full resize-y bg-transparent font-editorial text-3xl font-bold leading-tight text-ink placeholder:text-[#9B998F] sm:text-4xl"
                />

                <div className="mt-6 border-t border-pencil pt-5">

                  <label
                    htmlFor="article-excerpt"
                    className="elevit-label"
                  >
                    Short description
                  </label>

                  <textarea
                    id="article-excerpt"
                    value={form.excerpt}
                    maxLength={300}
                    rows={3}
                    onChange={(e) =>
                      setField(
                        "excerpt",
                        e.target.value
                      )
                    }
                    placeholder="Introduce the article to your readers..."
                    className="mt-3 w-full resize-y bg-transparent text-base leading-7 text-graphite"
                  />

                  <p className="text-right text-xs text-graphite">
                    {form.excerpt.length}/300
                  </p>

                </div>

              </div>

              {/* RICH TEXT EDITOR */}

              <div className="min-w-0 border border-pencil bg-ivory">

                <div className="border-b border-pencil px-5 py-3">

                  <p className="elevit-label">
                    Writing canvas
                  </p>

                </div>

                {editor && (

                  <div className="border-b border-pencil bg-[#F0EDE4] p-2">

                    {/* TOOLBAR ROW 1 */}

                    <div className="flex flex-wrap items-center gap-1">

                      <Tool
                        label="Undo"
                        disabled={!editor.can().undo()}
                        onClick={() =>
                          editor.chain().focus().undo().run()
                        }
                      >
                        <Undo size={17} />
                      </Tool>

                      <Tool
                        label="Redo"
                        disabled={!editor.can().redo()}
                        onClick={() =>
                          editor.chain().focus().redo().run()
                        }
                      >
                        <Redo size={17} />
                      </Tool>

                      <ToolDivider />

                      <select
                        aria-label="Paragraph or heading"
                        value={
                          [1, 2, 3, 4, 5, 6].find(
                            (level) =>
                              editor.isActive(
                                "heading",
                                { level }
                              )
                          ) || "paragraph"
                        }
                        onChange={(e) => {
                          const value = e.target.value;

                          if (value === "paragraph") {
                            editor
                              .chain()
                              .focus()
                              .setParagraph()
                              .run();
                          } else {
                            editor
                              .chain()
                              .focus()
                              .setHeading({
                                level: Number(value) as
                                  1 | 2 | 3 | 4 | 5 | 6,
                              })
                              .run();
                          }
                        }}
                        className="min-h-11 border border-pencil bg-ivory px-2 text-xs"
                      >
                        <option value="paragraph">
                          Paragraph
                        </option>

                        {[1, 2, 3, 4, 5, 6].map(
                          (level) => (
                            <option
                              key={level}
                              value={level}
                            >
                              Heading {level}
                            </option>
                          )
                        )}

                      </select>

                      <select
                        aria-label="Font size"
                        value={
                          editor.getAttributes(
                            "textStyle"
                          ).fontSize || ""
                        }
                        onChange={(e) => {
                          const value = e.target.value;

                          if (value) {
                            editor
                              .chain()
                              .focus()
                              .setFontSize(value)
                              .run();
                          } else {
                            editor
                              .chain()
                              .focus()
                              .unsetFontSize()
                              .run();
                          }
                        }}
                        className="min-h-11 border border-pencil bg-ivory px-2 text-xs"
                      >
                        <option value="">
                          Default size
                        </option>

                        {[12, 14, 16, 17, 18, 20, 24, 28, 32, 40, 48].map(
                          (size) => (
                            <option
                              key={size}
                              value={`${size}px`}
                            >
                              {size}px
                            </option>
                          )
                        )}

                      </select>

                      <ToolDivider />

                      <Tool
                        label="Bold"
                        active={editor.isActive("bold")}
                        onClick={() =>
                          editor.chain().focus().toggleBold().run()
                        }
                      >
                        <Bold size={17} />
                      </Tool>

                      <Tool
                        label="Italic"
                        active={editor.isActive("italic")}
                        onClick={() =>
                          editor.chain().focus().toggleItalic().run()
                        }
                      >
                        <Italic size={17} />
                      </Tool>

                      <Tool
                        label="Underline"
                        active={editor.isActive("underline")}
                        onClick={() =>
                          editor.chain().focus().toggleUnderline().run()
                        }
                      >
                        <Underline size={17} />
                      </Tool>

                      <Tool
                        label="Strikethrough"
                        active={editor.isActive("strike")}
                        onClick={() =>
                          editor.chain().focus().toggleStrike().run()
                        }
                      >
                        <Strikethrough size={17} />
                      </Tool>

                      <Tool
                        label="Superscript"
                        active={editor.isActive("superscript")}
                        onClick={() =>
                          editor.chain().focus().toggleSuperscript().run()
                        }
                      >
                        <SuperscriptIcon size={17} />
                      </Tool>

                      <Tool
                        label="Subscript"
                        active={editor.isActive("subscript")}
                        onClick={() =>
                          editor.chain().focus().toggleSubscript().run()
                        }
                      >
                        <SubscriptIcon size={17} />
                      </Tool>

                      <ToolDivider />

                      {/* TEXT COLOUR */}

                      <label
                        title="Text colour"
                        className="flex min-h-11 items-center gap-1 px-2 text-xs"
                      >
                        Text

                        <input
                          type="color"
                          aria-label="Text colour"
                          value={
                            /^#[0-9a-f]{6}$/i.test(
                              editor.getAttributes(
                                "textStyle"
                              ).color || ""
                            )
                              ? editor.getAttributes(
                                  "textStyle"
                                ).color
                              : "#22241f"
                          }
                          onChange={(e) =>
                            editor
                              .chain()
                              .focus()
                              .setColor(e.target.value)
                              .run()
                          }
                          className="h-7 w-8 cursor-pointer"
                        />

                      </label>

                      <Tool
                        label="Toggle yellow highlight"
                        active={editor.isActive("highlight")}
                        onClick={() =>
                          editor
                            .chain()
                            .focus()
                            .toggleHighlight({
                              color: "#ffe066",
                            })
                            .run()
                        }
                      >
                        <Highlighter size={17} />
                      </Tool>

                      <Tool
                        label="Clear text formatting"
                        onClick={() =>
                          editor
                            .chain()
                            .focus()
                            .unsetAllMarks()
                            .run()
                        }
                      >
                        <RemoveFormatting size={17} />
                      </Tool>

                    </div>

                    {/* TOOLBAR ROW 2 */}

                    <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-pencil pt-2">

                      <Tool
                        label="Align left"
                        active={editor.isActive({
                          textAlign: "left",
                        })}
                        onClick={() =>
                          editor.chain().focus().setTextAlign("left").run()
                        }
                      >
                        <AlignLeft size={18} />
                      </Tool>

                      <Tool
                        label="Align centre"
                        active={editor.isActive({
                          textAlign: "center",
                        })}
                        onClick={() =>
                          editor.chain().focus().setTextAlign("center").run()
                        }
                      >
                        <AlignCenter size={18} />
                      </Tool>

                      <Tool
                        label="Align right"
                        active={editor.isActive({
                          textAlign: "right",
                        })}
                        onClick={() =>
                          editor.chain().focus().setTextAlign("right").run()
                        }
                      >
                        <AlignRight size={18} />
                      </Tool>

                      <Tool
                        label="Justify text"
                        active={editor.isActive({
                          textAlign: "justify",
                        })}
                        onClick={() =>
                          editor.chain().focus().setTextAlign("justify").run()
                        }
                      >
                        <AlignJustify size={18} />
                      </Tool>

                      <ToolDivider />

                      <Tool
                        label="Bullet list"
                        active={editor.isActive("bulletList")}
                        onClick={() =>
                          editor.chain().focus().toggleBulletList().run()
                        }
                      >
                        <List size={18} />
                      </Tool>

                      <Tool
                        label="Numbered list"
                        active={editor.isActive("orderedList")}
                        onClick={() =>
                          editor.chain().focus().toggleOrderedList().run()
                        }
                      >
                        <ListOrdered size={18} />
                      </Tool>

                      <Tool
                        label="Block quotation"
                        active={editor.isActive("blockquote")}
                        onClick={() =>
                          editor.chain().focus().toggleBlockquote().run()
                        }
                      >
                        <Quote size={18} />
                      </Tool>

                      <Tool
                        label="Code block"
                        active={editor.isActive("codeBlock")}
                        onClick={() =>
                          editor.chain().focus().toggleCodeBlock().run()
                        }
                      >
                        <Code size={18} />
                      </Tool>

                      <Tool
                        label="Horizontal divider"
                        onClick={() =>
                          editor.chain().focus().setHorizontalRule().run()
                        }
                      >
                        <Minus size={18} />
                      </Tool>

                      <ToolDivider />

                      <Tool
                        label="Add or remove link"
                        active={editor.isActive("link")}
                        onClick={addLink}
                      >
                        <LinkIcon size={18} />
                      </Tool>

                      <Tool
                        label="Insert image from URL"
                        onClick={addImageByUrl}
                      >
                        <ImageIcon size={18} />
                      </Tool>

                      <Tool
                        label="Upload article image"
                        disabled={uploading}
                        onClick={() =>
                          contentInputRef.current?.click()
                        }
                      >
                        <Upload size={18} />
                      </Tool>

                      <Tool
                        label="Insert table"
                        onClick={insertTable}
                      >
                        <TableIcon size={18} />
                      </Tool>

                    </div>

                    

                    {/* ENGINEERING WRITING TOOLS */}

                    <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-pencil pt-2">

                      <span className="px-2 font-technical text-xs text-terracotta">

                        ENGINEERING

                      </span>

                      <Tool
                        label="Insert inline equation"
                        onClick={() =>
                          insertEquation(false)
                        }
                      >

                        <span className="font-editorial text-sm">

                          fx

                        </span>

                      </Tool>

                      <Tool
                        label="Insert standalone equation"
                        onClick={() =>
                          insertEquation(true)
                        }
                      >

                        <span className="font-editorial text-lg">

                          ∑

                        </span>

                      </Tool>

                      <span className="text-xs text-graphite">

                        Click an equation to edit it.

                      </span>

                      {editor.isActive("codeBlock") && (

                        <select
                          aria-label="Programming language"
                          value={
                            editor.getAttributes(
                              "codeBlock"
                            ).language || ""
                          }
                          onChange={(event) => {
                            editor
                              .chain()
                              .focus()
                              .updateAttributes(
                                "codeBlock",
                                {
                                  language:
                                    event.target.value ||
                                    null,
                                }
                              )
                              .run();
                          }}
                          className="min-h-11 border border-pencil bg-ivory px-3 text-xs"
                        >

                          {codeLanguages.map(
                            (language) => (

                              <option
                                key={language.value}
                                value={language.value}
                              >

                                {language.label}

                              </option>

                            )
                          )}

                        </select>

                      )}

                    </div>

{/* CONTEXTUAL TABLE TOOLS */}

                    {editor.isActive("table") && (

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-pencil pt-3">

                        <span className="px-2 font-technical text-xs text-terracotta">
                          TABLE
                        </span>

                        {[
                          {
                            label: "+ Row",
                            action: () =>
                              editor.chain().focus().addRowAfter().run(),
                          },
                          {
                            label: "+ Column",
                            action: () =>
                              editor.chain().focus().addColumnAfter().run(),
                          },
                          {
                            label: "Delete row",
                            action: () =>
                              editor.chain().focus().deleteRow().run(),
                          },
                          {
                            label: "Delete column",
                            action: () =>
                              editor.chain().focus().deleteColumn().run(),
                          },
                          {
                            label: "Merge cells",
                            action: () =>
                              editor.chain().focus().mergeCells().run(),
                          },
                          {
                            label: "Split cell",
                            action: () =>
                              editor.chain().focus().splitCell().run(),
                          },
                          {
                            label: "Toggle header",
                            action: () =>
                              editor.chain().focus().toggleHeaderRow().run(),
                          },
                          {
                            label: "Delete table",
                            action: () => {
                              if (
                                window.confirm(
                                  "Delete this table?"
                                )
                              ) {
                                editor.chain().focus().deleteTable().run();
                              }
                            },
                          },
                        ].map((item) => (

                          <button
                            type="button"
                            key={item.label}
                            onMouseDown={(e) =>
                              e.preventDefault()
                            }
                            onClick={item.action}
                            className="min-h-11 border border-pencil bg-ivory px-3 text-xs hover:text-terracotta"
                          >
                            {item.label}
                          </button>

                        ))}

                      </div>

                    )}

                    {/* CONTEXTUAL IMAGE TOOLS */}

                    {editor.isActive("image") && (

                      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-pencil pt-3">

                        <span className="px-2 font-technical text-xs text-terracotta">
                          IMAGE WIDTH
                        </span>

                        {[240, 400, 600, 760].map(
                          (width) => (

                            <button
                              type="button"
                              key={width}
                              onMouseDown={(e) =>
                                e.preventDefault()
                              }
                              onClick={() =>
                                resizeImage(width)
                              }
                              className="min-h-11 border border-pencil bg-ivory px-3 text-xs hover:text-terracotta"
                            >
                              {width}px
                            </button>

                          )
                        )}

                        <button
                          type="button"
                          onMouseDown={(e) =>
                            e.preventDefault()
                          }
                          onClick={editImageAlt}
                          className="min-h-11 border border-pencil bg-ivory px-3 text-xs hover:text-terracotta"
                        >
                          Edit alt text
                        </button>

                      </div>

                    )}

                  </div>

                )}

                {/* HIDDEN CONTENT UPLOADER */}

                <input
                  ref={contentInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleUpload(e, "content")
                  }
                />

                {/* WRITING CANVAS */}

                <EditorContent editor={editor} />

                {/* DOCUMENT STATISTICS */}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pencil bg-paper px-5 py-4 text-xs text-graphite">

                  <div className="flex gap-4">
                    <span>{wordCount} words</span>

                    <span>
                      {readingTime} min read
                    </span>
                  </div>

                  <span>
                    {hasUnsavedChanges
                      ? "Unsaved server changes"
                      : "No unsaved changes"}
                  </span>

                </div>

              </div>

            </section>

            {/* PUBLISHING SIDEBAR */}

            {!focusMode && (

              <aside className="min-w-0 space-y-5">

                {/* ARTICLE SETTINGS */}

                <section className="space-y-4 border border-pencil bg-ivory p-5">

                  <h2 className="font-editorial text-2xl font-bold">
                    Publishing details
                  </h2>

                  <p className="text-xs uppercase tracking-wide text-graphite">

                    {articleId
                      ? `Server status: ${originalStatus}`
                      : "New article"}

                  </p>

                  <label className="block space-y-2">

                    <span className="text-xs font-medium text-graphite">
                      Category
                    </span>

                    <select
                      value={form.category}
                      onChange={(e) =>
                        setField(
                          "category",
                          e.target.value
                        )
                      }
                      className={styles.field}
                    >

                      {Array.from(
                        new Set([
                          ...categories,
                          form.category,
                        ])
                      ).map((category) => (
                        <option
                          key={category}
                          value={category}
                        >
                          {category}
                        </option>
                      ))}

                    </select>

                  </label>

                  <label className="block space-y-2">

                    <span className="text-xs font-medium text-graphite">
                      Author
                    </span>

                    <input
                      value={form.author}
                      maxLength={100}
                      onChange={(e) =>
                        setField(
                          "author",
                          e.target.value
                        )
                      }
                      className={styles.field}
                    />

                  </label>

                  <label className="block space-y-2">

                    <span className="text-xs font-medium text-graphite">
                      Tags
                    </span>

                    <input
                      value={form.tags}
                      onChange={(e) =>
                        setField(
                          "tags",
                          e.target.value
                        )
                      }
                      placeholder="ESP32, IoT, Electronics"
                      className={styles.field}
                    />

                    <span className="text-xs text-graphite">
                      Separate tags with commas.
                    </span>

                  </label>

                  <label className="block space-y-2">

                    <span className="text-xs font-medium text-graphite">
                      URL slug
                    </span>

                    <input
                      value={form.slug}
                      maxLength={180}
                      onChange={(e) =>
                        setField(
                          "slug",
                          e.target.value
                        )
                      }
                      placeholder="article-url"
                      className={styles.field}
                    />

                  </label>

                  <p className="break-all font-technical text-xs leading-6 text-graphite">
                    elevateorbit.in/blog/{form.slug}
                  </p>

                </section>

                {/* COVER IMAGE */}

                <section className="space-y-4 border border-pencil bg-ivory p-5">

                  <h2 className="font-editorial text-2xl font-bold">
                    Cover image
                  </h2>

                  {isHttpsUrl(form.coverImage) && (

                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={form.coverImage}
                      alt="Article cover preview"
                      className="aspect-video w-full border border-pencil object-cover"
                    />

                  )}

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() =>
                      coverInputRef.current?.click()
                    }
                    className="elevit-secondary w-full justify-center"
                  >
                    <Upload size={17} />

                    {isCoverUploading
                      ? "Uploading..."
                      : "Upload cover image"}
                  </button>

                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleUpload(e, "cover")
                    }
                  />

                  <p className="text-xs text-graphite">
                    Maximum image size: 8 MB
                  </p>

                  <input
                    type="url"
                    aria-label="Cover image URL"
                    value={form.coverImage}
                    onChange={(e) =>
                      setField(
                        "coverImage",
                        e.target.value
                      )
                    }
                    placeholder="Or enter an HTTPS URL"
                    className={styles.field}
                  />

                  {form.coverImage && (
                    <button
                      type="button"
                      onClick={() =>
                        setField("coverImage", "")
                      }
                      className="min-h-11 text-xs text-terracotta"
                    >
                      Remove cover image
                    </button>
                  )}

                </section>

                {/* SEO SETTINGS */}

                <section className="space-y-4 border border-pencil bg-ivory p-5">

                  <h2 className="font-editorial text-2xl font-bold">
                    Search visibility
                  </h2>

                  <label className="block space-y-2">

                    <span className="text-xs text-graphite">
                      SEO title
                    </span>

                    <input
                      value={form.seoTitle}
                      maxLength={70}
                      onChange={(e) =>
                        setField(
                          "seoTitle",
                          e.target.value
                        )
                      }
                      placeholder="Search result title"
                      className={styles.field}
                    />

                    <span className="block text-right text-xs text-graphite">
                      {form.seoTitle.length}/70
                    </span>

                  </label>

                  <label className="block space-y-2">

                    <span className="text-xs text-graphite">
                      Meta description
                    </span>

                    <textarea
                      value={form.metaDescription}
                      maxLength={160}
                      rows={4}
                      onChange={(e) =>
                        setField(
                          "metaDescription",
                          e.target.value
                        )
                      }
                      placeholder="Describe this article for search engines"
                      className={styles.field}
                    />

                    <span className="block text-right text-xs text-graphite">
                      {form.metaDescription.length}/160
                    </span>

                  </label>

                  {/* SEARCH RESULT PREVIEW */}

                  <div className="border-t border-pencil pt-4">

                    <p className="elevit-label">
                      Search preview
                    </p>

                    <p className="mt-3 break-all text-xs text-sage">
                      elevateorbit.in/blog/{form.slug}
                    </p>

                    <p className="mt-2 break-words text-base font-medium text-[#2450A5]">

                      {form.seoTitle ||
                        form.title ||
                        "Article title"}

                    </p>

                    <p className="mt-2 break-words text-xs leading-6 text-graphite">

                      {form.metaDescription ||
                        form.excerpt ||
                        "Your article description."}

                    </p>

                  </div>

                </section>

                <p className="text-xs leading-6 text-graphite">
                  Automatic recovery is stored in this browser.
                  Use Save draft to store the article in Firebase.
                  Publishing requires confirmation.
                </p>

              </aside>

            )}

          </div>

        </fieldset>

      </div>

      {/* ARTICLE PREVIEW */}

      {showPreview && (
        <StudioPreview
          title={form.title}
          excerpt={form.excerpt}
          author={form.author}
          category={form.category}
          coverImage={form.coverImage}
          content={html}
          onClose={() => setShowPreview(false)}
        />
      )}

    </main>
  );
}
