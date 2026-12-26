"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { genUploader } from "uploadthing/client";
import type { OurFileRouter } from "@/app/api/uploadthing/core";
import { notesCatalog } from "@/lib/notesCatalog";
import { slugify, type Book } from "@/lib/notebooks";
import styles from "./desk.module.css";
const empty: Book = {
  name: "",
  semester: "",
  title: "Notes Set 1",
  description: "",
  id: "",
  slug: "",
  images: [],
  published: false,
  updated: 0,
  seo: "",
};
const { uploadFiles } = genUploader<OurFileRouter>();
async function api(data?: Book & { remove?: boolean }) {
  const r = await fetch(
    "/api/admin/notes",
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  if (!r.ok)
    throw Error(
      (await r.json().catch(() => null))?.error ||
        "Could not access notes. Check your admin session.",
    );
  return r.json();
}
function message(e: unknown) {
  return e instanceof Error ? e.message : "Please retry.";
}
export default function Manager() {
  const [rows, setRows] = useState<Book[]>([]),
    [book, setBook] = useState(empty),
    [custom, setCustom] = useState(false);
  const [files, setFiles] = useState<File[]>([]),
    [busy, setBusy] = useState(true),
    [status, say] = useState("Loading…"),
    [key, setKey] = useState(0);
  const [preview, setPreview] = useState<string[]>([]);
  useEffect(() => {
    let live = true;
    api()
      .then((data) => {
        if (live) {
          setRows(data);
          say("");
        }
      })
      .catch((e) => say(message(e)))
      .finally(() => {
        if (live) setBusy(false);
      });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreview(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);
  const subjects = Array.from(
    new Map([...notesCatalog, ...rows].map((s) => [s.name, s])).values(),
  );
  const pages = files.length ? preview : book.images;
  function update(fields: Partial<Book>) {
    setBook((old) => ({ ...old, ...fields }));
  }
  function open(row = empty) {
    setBook(row);
    setFiles([]);
    setCustom(false);
    setKey((k) => k + 1);
    say("");
    window.scrollTo({ top: 0 });
  }
  async function convert(file: File) {
    setBusy(true);
    setFiles([]);
    try {
      if (file.size > 80 * 1024 * 1024)
        throw Error("Choose a PDF below 80 MB.");
      say("Opening PDF locally…");
      const pdf = await import("pdfjs-dist");
      pdf.GlobalWorkerOptions.workerSrc = "/elevit-pdf.worker.min.mjs";
      const task = pdf.getDocument({
        data: await file.arrayBuffer(),
        isEvalSupported: false,
      });
      try {
        const doc = await task.promise;
        if (doc.numPages > 250)
          throw Error("Split this notebook into sets of 250 pages or fewer.");
        const output: File[] = [];
        for (let i = 1; i <= doc.numPages; i++) {
          say("Preparing page " + i + " of " + doc.numPages);
          const page = await doc.getPage(i),
            base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({
            scale: 2200 / Math.max(base.width, base.height),
          });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          await page.render({ canvas, viewport }).promise;
          const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/webp", 0.87),
          );
          canvas.width = 0;
          page.cleanup();
          if (
            !blob ||
            blob.size > 4 * 1024 * 1024 ||
            !["image/webp", "image/png"].includes(blob.type)
          )
            throw Error(
              "Page " + i + " could not be prepared. Try a smaller PDF.",
            );
          output.push(
            new File(
              [blob],
              String(i).padStart(4, "0") + "." + blob.type.split("/")[1],
              { type: blob.type },
            ),
          );
        }
        setFiles(output);
        say("Preview ready. Check the pages before saving.");
      } finally {
        await task.destroy();
      }
    } catch (e) {
      say(message(e));
      setKey((k) => k + 1);
    } finally {
      setBusy(false);
    }
  }
  async function save(published: boolean, remove = false) {
    if (
      remove &&
      !confirm(
        "Delete this listing? Uploaded images will remain in UploadThing.",
      )
    )
      return;
    setBusy(true);
    try {
      let images = book.images;
      if (!remove && files.length) {
        images = [];
        for (let i = 0; i < files.length; i += 6) {
          say(
            "Uploading pages " +
              (i + 1) +
              "–" +
              Math.min(i + 6, files.length) +
              " of " +
              files.length,
          );
          const batch = files.slice(i, i + 6);
          const result = await uploadFiles("adminNotePages", { files: batch });
          for (const file of batch) {
            const url = result.find((r) => r.name === file.name)?.ufsUrl;
            if (!url) throw Error("Missing page " + file.name);
            images.push(url);
          }
        }
        update({ images });
        setFiles([]);
      }
      say("Saving…");
      const saved = await api({ ...book, images, published, remove });
      setRows((old) => [
        ...(remove ? [] : [saved]),
        ...old.filter((b) => b.id !== book.id),
      ]);
      open();
      say(
        remove
          ? "Listing removed."
          : published
            ? "Published to the notes library."
            : "Draft saved. Hidden from the catalogue.",
      );
    } catch (e) {
      say(message(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className={styles.desk}>
      <Link href="/admin">← Admin dashboard</Link>
      <h1>Notes manager</h1>
      <p>Upload a handwritten notebook or add a set to an existing subject.</p>
      <div className={styles.grid}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save(
              (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                "value",
              ) === "publish",
            );
          }}
        >
          <fieldset disabled={busy}>
            <h2>{book.id ? "Edit notebook" : "New notebook"}</h2>
            <label>
              Subject
              <select
                required
                disabled={!!book.id}
                value={custom ? "+" : book.name}
                onChange={(e) => {
                  const value = e.target.value,
                    s = subjects.find((item) => item.name === value);
                  setCustom(value === "+");
                  const slug = slugify(value);
                  const count = notesCatalog.find((n) => n.name === value)
                    ?.route
                    ? slug === "microprocessor-and-microcontroller"
                      ? 2
                      : 1
                    : 0;
                  let n = count + 1;
                  while (
                    rows.some(
                      (b) => b.slug === slug && b.title === "Notes Set " + n,
                    )
                  )
                    n++;
                  update({
                    name: s?.name || "",
                    semester: s?.semester || "",
                    title: "Notes Set " + n,
                  });
                }}
              >
                <option value="">Choose a subject</option>
                <option value="+">+ Add new subject</option>
                {subjects.map((s) => (
                  <option key={s.name}>{s.name}</option>
                ))}
              </select>
            </label>
            {custom && (
              <>
                <label>
                  Subject name
                  <input
                    required
                    maxLength={90}
                    value={book.name}
                    onChange={(e) => update({ name: e.target.value })}
                  />
                </label>
                <label>
                  Semester or elective
                  <input
                    required
                    maxLength={40}
                    value={book.semester}
                    onChange={(e) => update({ semester: e.target.value })}
                  />
                </label>
              </>
            )}
            {book.name && (
              <small>
                /notes/{slugify(book.name)} · {book.semester}
              </small>
            )}
            <label>
              Notebook title or unit
              <input
                required
                maxLength={90}
                value={book.title}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
            <label>
              Topics covered · also used for search descriptions
              <textarea
                required
                rows={3}
                maxLength={600}
                value={book.description}
                onChange={(e) => update({ description: e.target.value })}
              />
            </label>
            <label>
              Search title (optional)
              <input
                maxLength={120}
                placeholder={book.name + " – " + book.title}
                value={book.seo}
                onChange={(e) => update({ seo: e.target.value })}
              />
            </label>
            <label>
              {book.id ? "Replace PDF (optional)" : "Choose PDF"}
              <input
                key={key}
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void convert(f);
                }}
              />
            </label>
            <small>
              Only page images are uploaded. Anyone with a direct image link can
              view it, including draft images.
            </small>
            {pages.length > 0 && (
              <>
                <h3>
                  {pages.length} pages{" "}
                  {files.length > 0 &&
                    " · " +
                      (files.reduce((n, f) => n + f.size, 0) / 1048576).toFixed(
                        1,
                      ) +
                      " MB"}
                </h3>
                <div className={styles.strip}>
                  {pages.map((url, i) => (
                    <a key={url} href={url} target="_blank" rel="noreferrer">
                      <img src={url} loading="lazy" alt={"Page " + (i + 1)} />
                      {i + 1}
                    </a>
                  ))}
                </div>
              </>
            )}
            <button value="publish" disabled={!pages.length}>
              {book.published ? "Update live set" : "Publish"}
            </button>
            <button value="draft" disabled={!pages.length}>
              {book.published ? "Unpublish and save" : "Save draft"}
            </button>
            <button type="button" onClick={() => open()}>
              Reset
            </button>
            {book.id && (
              <button type="button" onClick={() => save(false, true)}>
                Delete listing
              </button>
            )}
          </fieldset>
          <p role="status">{status}</p>
        </form>
        <aside>
          <h2>Managed sets · {rows.length}</h2>
          <p>Original site notebooks are preserved separately.</p>
          {rows.map((b) => (
            <article key={b.id}>
              <strong>{b.name}</strong>
              <p>
                {b.title} · {b.images.length} pages ·{" "}
                {b.published ? "Live" : "Draft"}
              </p>
              <button disabled={busy} onClick={() => open(b)}>
                Edit
              </button>
              {b.published && <Link href={"/notebooks/" + b.id}>Read ↗</Link>}
            </article>
          ))}
        </aside>
      </div>
    </main>
  );
}
