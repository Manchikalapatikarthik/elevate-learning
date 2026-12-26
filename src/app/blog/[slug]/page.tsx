
import fs from "fs";
import path from "path";
import matter from "gray-matter";

import { cache } from "react";
import { remark } from "remark";
import html from "remark-html";
import sanitizeHtml from "sanitize-html";

import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Clock,
} from "lucide-react";

import Navbar from "../../components/Navbar";
import ArticleReading from "../../components/ArticleReading";

import { adminDb } from "../../../lib/firebaseAdmin";
import { getAllPosts } from "../../../lib/posts";
import Footer from "../../components/Footer";

export const dynamic = "force-dynamic";

const BASE_URL = "https://www.elevateorbit.in";

type Params = Promise<{
  slug: string;
}>;

type Article = {
  title: string;
  date: string;
  content: string;
  coverImage?: string;
  author?: string;
  seoTitle?: string;
  metaDescription?: string;
};

/* ==========================================
   LOAD EXISTING ARTICLES
========================================== */

const getArticle = cache(
  async function (
    slug: string
  ): Promise<Article | null> {

    // Reject unsafe filesystem paths.

    if (
      !slug ||
      slug === "." ||
      slug === ".." ||
      /[\\/\0]/.test(slug)
    ) {
      return null;
    }

    /* ==========================================
       1. PUBLISHED FIRESTORE ARTICLES
    ========================================== */

    try {
      const snapshot = await adminDb
        .collection("articles")
        .where("slug", "==", slug)
        .where("status", "==", "published")
        .limit(1)
        .get();

      if (!snapshot.empty) {
        const data = snapshot.docs[0].data();

        const publishedDate =
          data.publishedAt?.toDate?.() ??
          data.createdAt?.toDate?.() ??
          null;

        return {
          title: String(
            data.title || ""
          ),

          date: publishedDate
            ? publishedDate.toLocaleDateString(
                "en-IN",
                {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }
              )
            : "",

          content: String(
            data.content || ""
          ),

          coverImage: String(
            data.coverImage || ""
          ),

          author: String(
            data.author || ""
          ),

          seoTitle: String(
            data.seoTitle || ""
          ),

          metaDescription: String(
            data.metaDescription ||
              data.excerpt ||
              ""
          ),
        };
      }

    } catch (error) {
      console.error(
        "Firestore article fetch error:",
        error
      );
    }

    /* ==========================================
       2. EXISTING MARKDOWN ARTICLES
    ========================================== */

    try {
      const postsDirectory = path.join(
        process.cwd(),
        "content/blog"
      );

      const fullPath = path.join(
        postsDirectory,
        `${slug}.md`
      );

      if (!fs.existsSync(fullPath)) {
        return null;
      }

      const fileContents = fs.readFileSync(
        fullPath,
        "utf8"
      );

      const matterResult =
        matter(fileContents);

      const processedContent = await remark()
        .use(html)
        .process(matterResult.content);

      return {
        title: String(
          matterResult.data.title || slug
        ),

        date: String(
          matterResult.data.date || ""
        ),

        content:
          processedContent.toString(),

        coverImage: String(
          matterResult.data.coverImage || ""
        ),

        author: String(
          matterResult.data.author || ""
        ),

        seoTitle: String(
          matterResult.data.seoTitle || ""
        ),

        metaDescription: String(
          matterResult.data.metaDescription ||
            matterResult.data.excerpt ||
            ""
        ),
      };

    } catch (error) {
      console.error(
        "Markdown article fetch error:",
        error
      );

      return null;
    }
  }
);

/* ==========================================
   READING TIME AND WORD COUNT
========================================== */

function getWordCount(content: string) {
  const plainText = sanitizeHtml(
    content.replace(/<[^>]+>/g, " "),
    {
      allowedTags: [],
      allowedAttributes: {},
    }
  )
    .replace(/&[a-zA-Z0-9#]+;/g, " ")
    .trim();

  return plainText
    ? plainText.split(/\s+/).length
    : 0;
}

/* ==========================================
   SAFE ARTICLE HTML

   Preserve supported editor formatting
   without allowing unrestricted HTML/CSS.
========================================== */

function prepareArticleHtml(content: string) {
  let headingCount = 0;

  const transformHeading = (
    tagName: string,
    attribs: Record<string, string>
  ) => ({
    tagName,

    attribs: {
      ...attribs,
      id: `section-${++headingCount}`,
    },
  });

  const colorPatterns = [
    /^#[0-9a-fA-F]{3}$/,
    /^#[0-9a-fA-F]{6}$/,
    /^rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)$/i,
    /^(black|white|red|blue|green|yellow|orange|purple|gray|grey|transparent)$/i,
  ];

  const safeHtml = sanitizeHtml(content, {
    allowedTags: [
      ...new Set([
        ...sanitizeHtml.defaults.allowedTags,

        "img",
        "span",
        "figure",
        "figcaption",
        "iframe",

        "u",
        "s",
        "del",
        "mark",
        "sub",
        "sup",

        "table",
        "caption",
        "thead",
        "tbody",
        "tfoot",
        "tr",
        "th",
        "td",
        "colgroup",
        "col",
      ]),
    ],

    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,

      "*": ["style"],

      span: ["data-type", "data-latex"],
      div: ["data-type", "data-latex"],

      a: [
        "href",
        "name",
        "target",
        "rel",
        "title",
      ],

      img: [
        "src",
        "alt",
        "title",
        "width",
        "height",
        "loading",
        "decoding",
      ],

      iframe: [
        "src",
        "title",
        "width",
        "height",
        "allow",
        "allowfullscreen",
        "loading",
        "referrerpolicy",
      ],

      h1: ["id"],
      h2: ["id"],
      h3: ["id"],
      h4: ["id"],
      h5: ["id"],
      h6: ["id"],

      code: ["class"],
      pre: ["class"],

      td: ["colspan", "rowspan"],
      th: ["colspan", "rowspan", "scope"],

      col: ["span", "width"],

      ol: ["start"],
    },

    allowedClasses: {
      code: ["language-*"],
      pre: ["language-*"],
    },

    /* SAFE CSS FORMATTING */

    allowedStyles: {
      "*": {
        "text-align": [
          /^(left|center|right|justify)$/,
        ],

        color: colorPatterns,

        "background-color": colorPatterns,

        "font-size": [
          /^(?:1[0-9]|[2-5][0-9]|6[0-4])px$/,
          /^(?:0\.[5-9]|[1-4](?:\.\d{1,2})?)rem$/,
        ],

        "font-weight": [
          /^(normal|bold|[1-9]00)$/,
        ],

        "font-style": [
          /^(normal|italic)$/,
        ],

        "text-decoration": [
          /^(none|underline|line-through)$/,
        ],

        "vertical-align": [
          /^(baseline|sub|super|middle|top|bottom)$/,
        ],

        "width": [
          /^(?:[1-9][0-9]?|100)%$/,
          /^\d{1,4}px$/,
          /^auto$/,
        ],

        "max-width": [
          /^(?:[1-9][0-9]?|100)%$/,
          /^\d{1,4}px$/,
        ],

        height: [
          /^\d{1,4}px$/,
          /^auto$/,
        ],
      },
    },

    allowedSchemes: [
      "http",
      "https",
      "mailto",
    ],

    allowedSchemesByTag: {
      iframe: ["https"],
    },

    allowProtocolRelative: false,

    allowedIframeHostnames: [
      "www.youtube.com",
      "www.youtube-nocookie.com",
      "player.vimeo.com",
    ],

    allowIframeRelativeUrls: false,

    transformTags: {
      h1: transformHeading,
      h2: transformHeading,
      h3: transformHeading,
      h4: transformHeading,
      h5: transformHeading,
      h6: transformHeading,

      a: sanitizeHtml.simpleTransform(
        "a",
        {
          rel: "noopener noreferrer",
        }
      ),

      img: sanitizeHtml.simpleTransform(
        "img",
        {
          loading: "lazy",
          decoding: "async",
        }
      ),

      iframe: sanitizeHtml.simpleTransform(
        "iframe",
        {
          loading: "lazy",
          referrerpolicy: "no-referrer",
        }
      ),
    },
  });

  // Make wide technical tables horizontally
  // scrollable on smaller screens.

  return safeHtml
    .replace(
      /<table\b([^>]*)>/gi,
      '<div class="journal-table-scroll" tabindex="0" role="region" aria-label="Scrollable article table"><table$1>'
    )
    .replace(
      /<\/table>/gi,
      "</table></div>"
    );
}

/* ==========================================
   SEO METADATA
========================================== */

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;

  const article = await getArticle(slug);

  if (!article) {
    return {
      title: "Article Not Found | ELEVIT",

      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const pageUrl =
    `${BASE_URL}/blog/${encodeURIComponent(slug)}`;

  const title =
    article.seoTitle || article.title;

  const description =
    article.metaDescription ||
    `Read ${article.title} on the ELEVIT Journal.`;

  return {
    title,
    description,

    alternates: {
      canonical: pageUrl,
    },

    openGraph: {
      title,
      description,

      url: pageUrl,
      siteName: "ELEVIT",
      type: "article",

      images: article.coverImage
        ? [article.coverImage]
        : [],
    },

    twitter: {
      card: article.coverImage
        ? "summary_large_image"
        : "summary",

      title,
      description,

      images: article.coverImage
        ? [article.coverImage]
        : [],
    },

    robots: {
      index: true,
      follow: true,
    },
  };
}

/* ==========================================
   INDIVIDUAL ARTICLE PAGE
========================================== */

export default async function PostPage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;

  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  const contentHtml =
    prepareArticleHtml(article.content);

  const wordCount =
    getWordCount(contentHtml);

  const readingMinutes = Math.max(
    1,
    Math.ceil(wordCount / 200)
  );

  const pageUrl =
    `${BASE_URL}/blog/${encodeURIComponent(slug)}`;

  const posts = await getAllPosts();

  const otherArticles = posts
    .filter((post) => post.slug !== slug)
    .sort((a, b) => {
      const dateA = Date.parse(a.date);
      const dateB = Date.parse(b.date);

      return (
        (Number.isNaN(dateB) ? 0 : dateB) -
        (Number.isNaN(dateA) ? 0 : dateA)
      );
    })
    .slice(0, 3);

  /* ==========================================
     ARTICLE STRUCTURED DATA
  ========================================== */

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Article",

    headline: article.title,

    description:
      article.metaDescription ||
      `Read ${article.title} on ELEVIT.`,

    mainEntityOfPage: pageUrl,

    ...(article.coverImage
      ? {
          image: article.coverImage,
        }
      : {}),

    ...(article.author
      ? {
          author: {
            "@type": "Person",
            name: article.author,
          },
        }
      : {}),

    publisher: {
      "@type": "Organization",
      name: "ELEVIT",
      url: BASE_URL,
    },

    inLanguage: "en",

    wordCount,
  };

  return (
    <main
      id="top"
      className="elevit-paper min-h-screen"
    >

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            structuredData
          ).replace(/</g, "\\u003c"),
        }}
      />

      <Navbar />

      {/* ==========================================
          ARTICLE HEADER
      ========================================== */}

      <header className="mx-auto w-full max-w-[1280px] px-5 pb-10 pt-28 sm:px-10 sm:pb-14 sm:pt-36">

        {/* RETURN TO JOURNAL */}

        <Link
          href="/blog"
          className="group inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
        >

          <ArrowLeft
            size={17}
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
          />

          Back to Journal

        </Link>

        {/* ARTICLE MASTHEAD */}

        <div className="mx-auto mt-7 max-w-5xl border-t border-pencil pt-8 text-center sm:mt-10 sm:pt-12">

          <p className="elevit-label text-terracotta">

            The ELEVIT Journal

          </p>

          <h1 className="mt-5 font-editorial text-[clamp(2.35rem,5.7vw,4.8rem)] font-bold leading-[1.12] tracking-[-0.045em] text-ink">

            {article.title}

          </h1>

          {/* ARTICLE METADATA */}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-graphite">

            {article.author && (

              <span className="font-medium text-ink">

                By {article.author}

              </span>

            )}

            {article.date && (
              <span>
                {article.date}
              </span>
            )}

            <span className="inline-flex items-center gap-2">

              <Clock
                size={16}
                className="text-terracotta"
                aria-hidden="true"
              />

              {readingMinutes} min read

            </span>

          </div>

          <div className="mx-auto mt-8 h-px w-16 bg-desk-accent-fill" />

        </div>

      </header>

      {/* ==========================================
          ORIGINAL ARTICLE COVER IMAGE
      ========================================== */}

      {article.coverImage && (

        <section
          aria-label="Article cover"
          className="mx-auto mb-12 w-full max-w-[1150px] px-5 sm:mb-16 sm:px-10"
        >

          <figure className="overflow-hidden border border-pencil bg-ivory">

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.coverImage}
              alt={`Cover image for ${article.title}`}
              loading="eager"
              decoding="async"
              className="block max-h-[620px] w-full object-contain"
            />

          </figure>

        </section>

      )}

      {/* ==========================================
          ARTICLE READING EXPERIENCE
      ========================================== */}

      <ArticleReading
        key={slug}
        contentHtml={contentHtml}
      />

      {/* ==========================================
          MORE PUBLISHED ARTICLES
      ========================================== */}

      {otherArticles.length > 0 && (

        <section className="mx-auto max-w-[1280px] px-5 pb-16 sm:px-10">

          <div className="border-t border-pencil pt-10">

            <div className="mb-8 flex flex-wrap items-end justify-between gap-5">

              <div>

                <p className="elevit-label text-terracotta">

                  From the editorial desk

                </p>

                <h2 className="mt-3 font-editorial text-3xl font-bold tracking-tight text-ink sm:text-4xl">

                  Continue exploring.

                </h2>

              </div>

              <Link
                href="/blog"
                className="elevit-link"
              >

                All stories

                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                />

              </Link>

            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

              {otherArticles.map((post) => (

                <article
                  key={post.slug}
                  className="min-w-0 border-b border-pencil pb-6"
                >

                  <Link
                    href={`/blog/${post.slug}`}
                    className="group block"
                  >

                    {post.coverImage && (

                      <div className="aspect-[16/10] overflow-hidden bg-ivory">

                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={post.coverImage}
                          alt={`Cover image for ${post.title}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.03]"
                        />

                      </div>

                    )}

                    <p className="mt-4 text-xs text-graphite">

                      {post.date}

                    </p>

                    <h3 className="mt-3 font-editorial text-2xl font-bold leading-tight text-ink group-hover:text-terracotta">

                      {post.title}

                    </h3>

                    {post.excerpt && (

                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-graphite">

                        {post.excerpt}

                      </p>

                    )}

                    <div className="mt-5 flex items-center gap-2 text-sm font-medium text-terracotta">

                      Read article

                      <ArrowUpRight
                        size={17}
                        aria-hidden="true"
                        className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
                      />

                    </div>

                  </Link>

                </article>

              ))}

            </div>

          </div>

        </section>

      )}

      {/* ==========================================
          RETURN TO JOURNAL
      ========================================== */}

      <section className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-5 px-5 pb-12 sm:px-10">

        <Link
          href="/blog"
          className="elevit-primary"
        >

          <ArrowLeft
            size={17}
            aria-hidden="true"
          />

          Back to Journal

        </Link>

        <a
          href="#top"
          className="elevit-link"
        >

          Back to top

          <ArrowUp
            size={16}
            aria-hidden="true"
          />

        </a>

      </section>

      {/* ==========================================
          FOOTER
      ========================================== */}

      <Footer />

    </main>
  );
}
