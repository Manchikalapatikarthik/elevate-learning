
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowUpRight,
  ArrowRight,
  Search,
  X,
  BookOpen,
} from "lucide-react";

/* ==========================================
   ARTICLE TYPE
========================================== */

type JournalArticle = {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  coverImage?: string;
};

type Props = {
  posts: JournalArticle[];
};

/* ==========================================
   ARTICLE COVER
========================================== */

function ArticleCover({
  post,
  featured = false,
}: {
  post: JournalArticle;
  featured?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!post.coverImage || failed) {
    return null;
  }

  return (
    <div
      className={`relative overflow-hidden bg-[#EAE4D8] ${
        featured
          ? "aspect-[4/3]"
          : "aspect-[16/10]"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={post.coverImage}
        alt={`Cover image for ${post.title}`}
        loading={featured ? "eager" : "lazy"}
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.035]"
      />
    </div>
  );
}

/* ==========================================
   FEATURED ARTICLE
========================================== */

function FeaturedArticle({
  post,
}: {
  post: JournalArticle;
}) {
  return (
    <article className="border-b border-pencil pb-10 sm:pb-14">

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

        <p className="elevit-label text-terracotta">
          The latest story
        </p>

        <p className="elevit-label">
          From the editorial desk
        </p>

      </div>

      <Link
        href={`/blog/${post.slug}`}
        className="group grid gap-7 md:grid-cols-2 md:items-center lg:gap-12"
      >

        {/* FEATURED COVER */}

        <ArticleCover
          post={post}
          featured
        />

        {/* ARTICLE DETAILS */}

        <div className="flex flex-col justify-center">

          <div className="flex flex-wrap items-center gap-3 text-xs text-graphite">

            <span className="font-technical text-terracotta">
              FEATURED
            </span>

            {post.date && (
              <>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-graphite"
                />

                <span>{post.date}</span>
              </>
            )}

          </div>

          <h2 className="mt-5 font-editorial text-[clamp(2rem,4vw,3.6rem)] font-bold leading-[1.12] tracking-[-0.045em] text-ink transition-colors group-hover:text-terracotta">

            {post.title}

          </h2>

          {post.excerpt && (
            <p className="mt-5 line-clamp-4 max-w-xl text-sm leading-7 text-graphite sm:text-base">

              {post.excerpt}

            </p>
          )}

          <div className="mt-8 flex min-h-11 items-center gap-3">

            <span className="border-b border-terracotta pb-1 text-sm font-semibold text-terracotta">
              Read the story
            </span>

            <ArrowUpRight
              size={21}
              strokeWidth={1.6}
              aria-hidden="true"
              className="text-terracotta motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
            />

          </div>

        </div>

      </Link>

    </article>
  );
}

/* ==========================================
   ARCHIVE ARTICLE
========================================== */

function ArchiveArticle({
  post,
  index,
}: {
  post: JournalArticle;
  index: number;
}) {
  return (
    <article className="min-w-0 border-b border-pencil pb-7">

      <Link
        href={`/blog/${post.slug}`}
        className="group flex h-full flex-col"
      >

        <ArticleCover post={post} />

        {/* ARTICLE NUMBER AND DATE */}

        <div className="mt-5 flex items-center justify-between gap-3">

          <div className="flex flex-wrap items-center gap-3 text-xs text-graphite">

            <span className="font-technical text-terracotta">
              {String(index).padStart(2, "0")}
            </span>

            {post.date && (
              <span>
                {post.date}
              </span>
            )}

          </div>

          <ArrowUpRight
            size={21}
            strokeWidth={1.5}
            aria-hidden="true"
            className="shrink-0 text-terracotta motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
          />

        </div>

        {/* TITLE */}

        <h3 className="mt-4 font-editorial text-2xl font-bold leading-tight tracking-[-0.025em] text-ink transition-colors group-hover:text-terracotta sm:text-[1.7rem]">

          {post.title}

        </h3>

        {/* ARTICLE DESCRIPTION */}

        {post.excerpt && (
          <p className="mt-3 line-clamp-3 text-sm leading-7 text-graphite">

            {post.excerpt}

          </p>
        )}

        {/* READ ARTICLE */}

        <div className="mt-auto flex items-center gap-2 pt-6 text-sm font-medium text-terracotta">

          Read article

          <ArrowRight
            size={16}
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
          />

        </div>

      </Link>

    </article>
  );
}

/* ==========================================
   ARTICLE SEARCH AND SORTING
========================================== */

export default function JournalFeed({
  posts,
}: Props) {
  const [query, setQuery] = useState("");

  const [sort, setSort] = useState<
    "newest" | "oldest" | "alphabetical"
  >("newest");

  const filteredPosts = useMemo(() => {
    const search = query.trim().toLowerCase();

    const results = posts.filter((post) => {
      const text =
        `${post.title} ${post.excerpt}`.toLowerCase();

      return search
        .split(/\s+/)
        .every((word) => text.includes(word));
    });

    return results.sort((a, b) => {
      if (sort === "alphabetical") {
        return a.title.localeCompare(b.title);
      }

      const dateA = Date.parse(a.date);
      const dateB = Date.parse(b.date);

      if (
        Number.isNaN(dateA) &&
        Number.isNaN(dateB)
      ) {
        return 0;
      }

      if (Number.isNaN(dateA)) return 1;
      if (Number.isNaN(dateB)) return -1;

      return sort === "newest"
        ? dateB - dateA
        : dateA - dateB;
    });

  }, [posts, query, sort]);

  const searching = query.trim().length > 0;

  const showFeatured =
    !searching &&
    sort === "newest" &&
    filteredPosts.length > 0;

  const featuredPost = showFeatured
    ? filteredPosts[0]
    : undefined;

  const archivePosts = showFeatured
    ? filteredPosts.slice(1)
    : filteredPosts;

  function resetFilters() {
    setQuery("");
    setSort("newest");
  }

  return (
    <section
      aria-label="Journal articles"
      className="pb-16 sm:pb-24"
    >

      {/* SEARCH AND FILTER BAR */}

      <div className="flex flex-col gap-4 border-y border-pencil py-4 sm:flex-row sm:items-center sm:justify-between">

        <div className="flex flex-wrap items-center gap-4">

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-11 items-center border-b border-terracotta text-sm font-semibold text-terracotta"
          >
            All stories
          </button>

          <span
            aria-live="polite"
            className="text-xs text-graphite"
          >
            {filteredPosts.length}{" "}
            {filteredPosts.length === 1
              ? "article"
              : "articles"}
          </span>

        </div>

        <div className="flex flex-col gap-3 sm:flex-row">

          {/* SEARCH INPUT */}

          <div className="relative flex min-h-11 items-center border border-pencil bg-ivory">

            <Search
              size={17}
              aria-hidden="true"
              className="absolute left-3 text-graphite"
            />

            <input
              type="search"
              aria-label="Search Journal articles"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search the journal..."
              className="min-h-11 w-full bg-transparent py-2 pl-10 pr-11 text-sm text-ink placeholder:text-graphite sm:w-60"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-0 flex h-11 w-11 items-center justify-center text-graphite hover:text-terracotta"
              >
                <X size={16} />
              </button>
            )}

          </div>

          {/* SORTING */}

          <select
            aria-label="Sort articles"
            value={sort}
            onChange={(event) =>
              setSort(
                event.target.value as typeof sort
              )
            }
            className="min-h-11 border border-pencil bg-ivory px-3 text-sm text-ink"
          >

            <option value="newest">
              Latest first
            </option>

            <option value="oldest">
              Oldest first
            </option>

            <option value="alphabetical">
              Title A–Z
            </option>

          </select>

        </div>

      </div>

      {/* FEATURED STORY */}

      {featuredPost && (
        <div className="mt-8 sm:mt-12">
          <FeaturedArticle post={featuredPost} />
        </div>
      )}

      {/* ARTICLE ARCHIVE */}

      {archivePosts.length > 0 && (

        <section
          aria-labelledby="archive-heading"
          className="mt-10 sm:mt-14"
        >

          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

            <div>

              <p className="elevit-label">
                {searching
                  ? "Search the publication"
                  : "Stories and perspectives"}
              </p>

              <h2
                id="archive-heading"
                className="mt-2 font-editorial text-4xl font-bold tracking-tight text-ink sm:text-5xl"
              >
                {searching
                  ? "Search results"
                  : "The archive"}

                <span className="text-terracotta">
                  .
                </span>
              </h2>

            </div>

            <span className="font-technical text-xs text-graphite">

              {String(archivePosts.length).padStart(
                2,
                "0"
              )}{" "}
              STORIES

            </span>

          </div>

          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">

            {archivePosts.map((post, index) => (
              <ArchiveArticle
                key={post.slug}
                post={post}
                index={
                  index + (featuredPost ? 2 : 1)
                }
              />
            ))}

          </div>

        </section>

      )}

      {/* EMPTY STATE */}

      {filteredPosts.length === 0 && (

        <div className="border-b border-pencil py-16 text-center sm:py-24">

          <BookOpen
            size={38}
            strokeWidth={1.2}
            aria-hidden="true"
            className="mx-auto text-terracotta"
          />

          <h2 className="mt-5 font-editorial text-3xl font-bold text-ink">

            {posts.length === 0
              ? "The next story is taking shape."
              : "No matching stories."}

          </h2>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-graphite">

            {posts.length === 0
              ? "New engineering articles will appear here when they are published."
              : "Try another keyword or explore the full Journal archive."}

          </p>

          {posts.length > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="elevit-primary mt-6"
            >
              View all stories
              <ArrowRight size={17} />
            </button>
          )}

        </div>

      )}

    </section>
  );
}
