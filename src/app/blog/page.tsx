
import type { Metadata } from "next";
import Link from "next/link";

import {
  ArrowUpRight,
  ArrowUp,
} from "lucide-react";

import Navbar from "../components/Navbar";
import JournalFeed from "../components/JournalFeed";

import { getAllPosts } from "../../lib/posts";
import Footer from "../components/Footer";

/* ==========================================
   JOURNAL METADATA
========================================== */

const BASE_URL = "https://www.elevateorbit.in";

const title = "Journal";

const description =
  "Explore the ELEVIT Journal, an independent student publication covering engineering, embedded systems, technology, research and innovation.";

export const metadata: Metadata = {
  title,

  description,

  alternates: {
    canonical: `${BASE_URL}/blog`,
  },

  openGraph: {
    title: "The ELEVIT Journal",
    description,
    url: `${BASE_URL}/blog`,
    siteName: "ELEVIT",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "The ELEVIT Journal",
    description,
  },

  robots: {
    index: true,
    follow: true,
  },
};

/* ==========================================
   KEEP EXISTING DYNAMIC ARTICLE LOADING
========================================== */

export const dynamic = "force-dynamic";

/* ==========================================
   JOURNAL HOMEPAGE
========================================== */

export default async function BlogPage() {

  const posts = await getAllPosts();

  const articles = posts.map((post) => ({
    slug: post.slug,

    title: post.title,

    excerpt: post.excerpt ?? "",

    date: String(post.date ?? ""),

    coverImage: post.coverImage || undefined,
  }));

  return (

    <main
      id="top"
      className="elevit-paper flex min-h-screen flex-col"
    >

      <Navbar />

      <div className="mx-auto w-full max-w-[1440px] flex-1 px-5 pt-28 sm:px-10 sm:pt-36 lg:px-16">

        {/* ==========================================
            EDITORIAL MASTHEAD
        ========================================== */}

        <header className="pb-8 sm:pb-10">

          {/* PUBLICATION IDENTITY */}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-pencil pt-5">

            <p className="elevit-label text-terracotta">

              An independent student publication

            </p>

            <p className="elevit-label">

              Est. 2026

            </p>

          </div>

          {/* JOURNAL TITLE */}

          <h1 className="mt-7 font-editorial text-[clamp(4.2rem,13vw,11rem)] font-bold leading-[0.94] tracking-[-0.075em] text-ink">

            Journal

            <span className="text-terracotta">
              .
            </span>

          </h1>

          {/* INTRODUCTION */}

          <div className="mt-7 grid items-end gap-5 md:grid-cols-[1fr_auto] sm:mt-10">

            <div>

              <h2 className="max-w-3xl font-editorial text-xl leading-relaxed text-ink sm:text-2xl">

                Engineering, technology and everything
                worth being curious about.

              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-graphite">

                A collection of ideas, technical explanations
                and discoveries from a student's perspective.
                Written to make engineering a little more
                understandable.

              </p>

            </div>

            <div className="hidden border-l border-pencil pl-5 text-right md:block">

              <p className="font-technical text-xs uppercase tracking-widest text-graphite">

                The ELEVIT Journal

              </p>

              <p className="mt-2 text-xs text-graphite">

                Learn. Question. Explore.

              </p>

            </div>

          </div>

          <div className="mt-9 h-[2px] w-full bg-desk-ink-fill sm:mt-11" />

        </header>

        {/* ==========================================
            PUBLISHED ARTICLES
        ========================================== */}

        <JournalFeed posts={articles} />

        {/* ==========================================
            EDITORIAL NOTE
        ========================================== */}

        <section className="mb-12 grid gap-6 border-y border-pencil py-10 md:grid-cols-[1fr_auto] md:items-end sm:mb-16">

          <div>

            <p className="elevit-label text-terracotta">

              A note from the editor

            </p>

            <h2 className="mt-4 max-w-3xl font-editorial text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">

              Curiosity creates possibilities.

            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-graphite">

              ELEVIT is a space to share what we learn,
              explore new ideas and look beyond the classroom.

            </p>

          </div>

          <Link
            href="/about"
            className="elevit-link group w-fit"
          >

            About ELEVIT

            <ArrowUpRight
              size={18}
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1"
            />

          </Link>

        </section>

      </div>

      {/* ==========================================
          FOOTER
      ========================================== */}

      <Footer />

    </main>

  );
}
