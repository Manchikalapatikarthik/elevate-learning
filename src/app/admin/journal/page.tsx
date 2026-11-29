
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import {
  Archive,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Clock,
  Eye,
  FileText,
  Globe,
  Image as ImageIcon,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

import StudioPreview from "../../components/StudioPreview";

type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content?: string;
  category: string;
  author: string;
  status: "draft" | "published";
  coverImage?: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
};

type Filter = "all" | "draft" | "published";

function formatDate(value?: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const actionClass =
  "inline-flex min-h-11 items-center gap-2 text-sm font-medium transition-colors hover:text-terracotta disabled:opacity-40";

export default function JournalManagerPage() {
  const [articles, setArticles] =
    useState<Article[]>([]);

  const [filter, setFilter] =
    useState<Filter>("all");

  const [search, setSearch] =
    useState("");

  const [categoryFilter, setCategoryFilter] =
    useState("all");

  const [sort, setSort] =
    useState("updated");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [busyId, setBusyId] =
    useState("");

  const [preview, setPreview] =
    useState<Article | null>(null);

  /* LOAD ARTICLE COLLECTION */

  const fetchArticles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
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
          data.error || "Unable to load articles."
        );
      }

      setArticles(
        Array.isArray(data.articles)
          ? data.articles
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load articles."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchArticles();
  }, [fetchArticles]);

  /* EDITORIAL STATISTICS */

  const drafts = articles.filter(
    (article) => article.status === "draft"
  );

  const published = articles.filter(
    (article) => article.status === "published"
  );

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          articles
            .map((article) => article.category)
            .filter(Boolean)
        )
      ).sort(),
    [articles]
  );

  /* SEARCH, FILTER AND SORT */

  const filteredArticles = useMemo(() => {
    const term = search.trim().toLowerCase();

    const results = articles.filter((article) => {
      const text = [
        article.title,
        article.slug,
        article.excerpt,
        article.author,
        article.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !term || text.includes(term);

      const matchesStatus =
        filter === "all" ||
        article.status === filter;

      const matchesCategory =
        categoryFilter === "all" ||
        article.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    });

    return results.sort((a, b) => {
      if (sort === "title") {
        return a.title.localeCompare(b.title);
      }

      const dateA =
        Date.parse(a.updatedAt || "") || 0;

      const dateB =
        Date.parse(b.updatedAt || "") || 0;

      return sort === "oldest"
        ? dateA - dateB
        : dateB - dateA;
    });
  }, [articles, search, filter, categoryFilter, sort]);

  /* ARTICLE MANAGEMENT */

  async function manageArticle(
    article: Article,
    action: "delete" | "unpublish"
  ) {
    if (busyId) return;

    const confirmed = window.confirm(
      action === "delete"
        ? `Permanently delete "${article.title}"? This cannot be undone.`
        : `Move "${article.title}" back to drafts? It will no longer be publicly available through its Firestore article record.`
    );

    if (!confirmed) return;

    setBusyId(article.id);
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/articles?id=${encodeURIComponent(
          article.id
        )}${
          action === "unpublish"
            ? "&action=unpublish"
            : ""
        }`,
        {
          method:
            action === "delete"
              ? "DELETE"
              : "PATCH",

          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Article action failed."
        );
      }

      setPreview(null);

      setMessage(
        action === "delete"
          ? "Article deleted successfully."
          : "Article moved to drafts."
      );

      await fetchArticles();

    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Article action failed."
      );
    } finally {
      setBusyId("");
    }
  }

  function resetFilters() {
    setFilter("all");
    setSearch("");
    setCategoryFilter("all");
    setSort("updated");
  }

  const statistics = [
    {
      label: "All articles",
      value: articles.length,
      icon: BookOpen,
      filter: "all" as const,
      color: "text-terracotta",
    },
    {
      label: "Drafts",
      value: drafts.length,
      icon: Clock,
      filter: "draft" as const,
      color: "text-[#936B38]",
    },
    {
      label: "Published",
      value: published.length,
      icon: Globe,
      filter: "published" as const,
      color: "text-sage",
    },
  ];

  return (
    <main className="elevit-paper min-h-screen">

      {/* STUDIO HEADER */}

      <header className="border-b border-pencil bg-paper">

        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-10">

          <Link
            href="/admin/journal"
            className="elevit-brand text-2xl text-terracotta"
          >
            ELEVIT Studio.
          </Link>

          <nav className="flex flex-wrap items-center gap-5">

            <Link
              href="/admin"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
            >
              <ArrowLeft size={16} />
              Admin dashboard
            </Link>

            <Link
              href="/blog"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
            >
              View Journal
              <ArrowUpRight size={16} />
            </Link>

          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[1350px] px-5 py-10 sm:px-10 sm:py-16">

        {/* EDITORIAL MASTHEAD */}

        <section className="flex flex-col gap-6 border-b border-pencil pb-8 sm:flex-row sm:items-end sm:justify-between">

          <div>
            <p className="elevit-label text-terracotta">
              Publication workspace
            </p>

            <h1 className="mt-3 font-editorial text-5xl font-bold tracking-[-0.045em] text-ink sm:text-7xl">
              Editorial desk
              <span className="text-terracotta">.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-graphite">
              A place to write, organise and publish
              engineering ideas worth sharing.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={fetchArticles}
              disabled={loading || Boolean(busyId)}
              className="elevit-secondary"
            >
              <RefreshCw
                size={17}
                className={
                  loading
                    ? "motion-safe:animate-spin"
                    : ""
                }
              />
              Refresh
            </button>

            <Link
              href="/admin/journal/new"
              className="elevit-primary"
            >
              <Plus size={19} />
              New article
            </Link>

          </div>
        </section>

        {/* STATUS MESSAGE */}

        {message && (
          <div
            role="status"
            className="mt-6 flex items-center justify-between gap-4 border border-pencil bg-ivory px-5 py-3 text-sm"
          >
            {message}

            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setMessage("")}
              className="min-h-11 min-w-11"
            >
              <X size={17} className="mx-auto" />
            </button>
          </div>
        )}

        {/* STATISTICS */}

        <section className="mt-8 grid gap-4 sm:grid-cols-3">

          {statistics.map((stat) => {
            const Icon = stat.icon;

            return (
              <button
                type="button"
                key={stat.label}
                aria-pressed={filter === stat.filter}
                onClick={() => setFilter(stat.filter)}
                className={`border bg-ivory p-6 text-left transition-colors hover:border-terracotta ${
                  filter === stat.filter
                    ? "border-terracotta"
                    : "border-pencil"
                }`}
              >

                <div className="flex items-center justify-between gap-3">

                  <span className="text-sm text-graphite">
                    {stat.label}
                  </span>

                  <Icon
                    size={20}
                    strokeWidth={1.5}
                    className={stat.color}
                  />

                </div>

                <p className="mt-5 font-editorial text-5xl text-ink">

                  {loading || error
                    ? "—"
                    : stat.value}

                </p>

              </button>
            );
          })}

        </section>

        {/* ARTICLE WORKSPACE */}

        <section className="mt-12">

          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">

            <div>
              <p className="elevit-label">
                Content collection
              </p>

              <h2 className="mt-2 font-editorial text-3xl font-bold text-ink sm:text-4xl">
                Your articles.
              </h2>
            </div>

            <span
              aria-live="polite"
              className="font-technical text-xs text-graphite"
            >
              {loading
                ? "LOADING"
                : `${filteredArticles.length} RESULTS`}
            </span>

          </div>

          {/* FILTER BAR */}

          <div className="grid gap-3 border-y border-pencil py-4 md:grid-cols-[1fr_200px_180px]">

            <div className="relative">

              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-graphite"
              />

              <input
                type="search"
                aria-label="Search articles"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search title, author, category..."
                className="min-h-11 w-full border border-pencil bg-ivory py-3 pl-10 pr-3 text-sm"
              />

            </div>

            <select
              aria-label="Filter category"
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value)
              }
              className="min-h-11 border border-pencil bg-ivory px-3 text-sm"
            >
              <option value="all">
                All categories
              </option>

              {categories.map((category) => (
                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort articles"
              value={sort}
              onChange={(e) =>
                setSort(e.target.value)
              }
              className="min-h-11 border border-pencil bg-ivory px-3 text-sm"
            >
              <option value="updated">
                Recently updated
              </option>

              <option value="oldest">
                Oldest updated
              </option>

              <option value="title">
                Title A–Z
              </option>
            </select>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="py-20 text-center text-graphite">
              <RefreshCw
                size={26}
                className="mx-auto mb-4 text-terracotta motion-safe:animate-spin"
              />
              Loading your articles...
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="border-b border-pencil py-16 text-center">

              <p role="alert" className="text-terracotta">
                {error}
              </p>

              <button
                type="button"
                onClick={fetchArticles}
                className="elevit-secondary mt-5"
              >
                Try again
              </button>

              <Link
                href="/admin/login"
                className="elevit-link mt-4"
              >
                Admin sign in
              </Link>

            </div>
          )}

          {/* EMPTY STATE */}

          {!loading &&
            !error &&
            filteredArticles.length === 0 && (
              <div className="border-b border-pencil py-20 text-center">

                <FileText
                  size={35}
                  strokeWidth={1.3}
                  className="mx-auto text-graphite"
                />

                <h3 className="mt-5 font-editorial text-2xl font-bold">
                  No matching articles.
                </h3>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="elevit-secondary mt-5"
                >
                  Reset filters
                </button>

              </div>
            )}

          {/* ARTICLE LIST */}

          {!loading &&
            !error &&
            filteredArticles.map((article) => (
              <article
                key={article.id}
                className="grid gap-5 border-b border-pencil py-7 sm:grid-cols-[180px_1fr]"
              >

                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden border border-pencil bg-ivory">

                  {article.coverImage ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={article.coverImage}
                      alt={`Cover for ${article.title}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon
                      size={30}
                      strokeWidth={1.3}
                      className="text-graphite"
                    />
                  )}

                </div>

                <div className="min-w-0">

                  <div className="flex flex-wrap items-center gap-3">

                    <span
                      className={`text-xs font-semibold uppercase tracking-wide ${
                        article.status === "published"
                          ? "text-sage"
                          : "text-[#936B38]"
                      }`}
                    >
                      {article.status}
                    </span>

                    <span className="text-xs text-graphite">
                      {article.category}
                    </span>

                  </div>

                  <Link
                    href={`/admin/journal/new?id=${encodeURIComponent(
                      article.id
                    )}`}
                    className="group"
                  >
                    <h3 className="mt-3 font-editorial text-2xl font-bold leading-tight text-ink group-hover:text-terracotta">
                      {article.title}
                    </h3>
                  </Link>

                  <p className="mt-3 line-clamp-2 text-sm leading-7 text-graphite">
                    {article.excerpt}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-graphite">

                    <span>By {article.author}</span>

                    <span>
                      Created: {formatDate(article.createdAt)}
                    </span>

                    <span>
                      Updated: {formatDate(article.updatedAt)}
                    </span>

                  </div>

                  <p className="mt-2 break-all font-technical text-xs text-graphite">
                    /blog/{article.slug}
                  </p>

                  {/* ARTICLE ACTIONS */}

                  <div className="mt-3 flex flex-wrap items-center gap-x-5">

                    <button
                      type="button"
                      onClick={() => setPreview(article)}
                      className={actionClass}
                    >
                      <Eye size={16} />
                      Preview
                    </button>

                    <Link
                      href={`/admin/journal/new?id=${encodeURIComponent(
                        article.id
                      )}`}
                      className={`${actionClass} text-terracotta`}
                    >
                      <Pencil size={16} />
                      Edit
                    </Link>

                    {article.status === "published" && (
                      <>
                        <Link
                          href={`/blog/${article.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={actionClass}
                        >
                          <ArrowUpRight size={16} />
                          View article
                        </Link>

                        <button
                          type="button"
                          disabled={Boolean(busyId)}
                          onClick={() =>
                            manageArticle(
                              article,
                              "unpublish"
                            )
                          }
                          className={`${actionClass} text-[#936B38]`}
                        >
                          <Archive size={16} />
                          Unpublish
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() =>
                        manageArticle(article, "delete")
                      }
                      className={`${actionClass} text-[#A33C32]`}
                    >
                      <Trash2 size={16} />
                      {busyId === article.id
                        ? "Processing..."
                        : "Delete"}
                    </button>

                  </div>

                </div>

              </article>
            ))}

        </section>

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-3 text-xs text-graphite">
          <span>ELEVIT Editorial Studio</span>
          <span>Private publication workspace</span>
        </footer>

      </div>

      {/* PRIVATE ARTICLE PREVIEW */}

      {preview && (
        <StudioPreview
          title={preview.title}
          excerpt={preview.excerpt}
          author={preview.author}
          category={preview.category}
          coverImage={preview.coverImage}
          content={preview.content || ""}
          onClose={() => setPreview(null)}
        />
      )}

    </main>
  );
}
