
"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  onAuthStateChanged,
  signOut,
} from "firebase/auth";

import type { User } from "firebase/auth";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  FileText,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Upload,
} from "lucide-react";

import { auth } from "../../firebase";
import { ADMIN_UID } from "../../lib/admin";

/* ==========================================
   ELEVIT ADMINISTRATION
========================================== */

type RecentArticle = {
  id: string;
  title: string;
  status: "draft" | "published";
  updatedAt?: string | null;
};

type JournalStats = {
  total: number;
  drafts: number;
  published: number;
  recent: RecentArticle[];
};

const initialStats: JournalStats = {
  total: 0,
  drafts: 0,
  published: 0,
  recent: [],
};

/* ==========================================
   ADDITIONAL WORKSPACES
========================================== */

const workspaces = [
  {
    title: "Notes",
    description:
      "Manage subjects, handwritten notes and study resources.",
    icon: FileText,
    href: "/admin/notes",
    color: "#3566A2",
    available: false,
  },
  {
    title: "Uploads",
    description:
      "Organise educational files and uploaded resources.",
    icon: Upload,
    href: "/admin/uploads",
    color: "#52745B",
    available: false,
  },
  {
    title: "Contributions",
    description:
      "Review student submissions and community suggestions.",
    icon: MessageSquare,
    href: "/admin/contributions",
    color: "#795F91",
    available: false,
  },
  {
    title: "Settings",
    description:
      "Manage platform preferences and administration options.",
    icon: Settings,
    href: "/admin/settings",
    color: "#936B38",
    available: false,
  },
];

function formatDate(value?: string | null) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/* ==========================================
   MAIN DASHBOARD
========================================== */

export default function AdminDashboard() {
  const router = useRouter();

  const [user, setUser] =
    useState<User | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [journalLoading, setJournalLoading] =
    useState(true);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [journalError, setJournalError] =
    useState("");

  const [logoutError, setLogoutError] =
    useState("");

  const [journalStats, setJournalStats] =
    useState<JournalStats>(initialStats);

  /* ==========================================
     ADMIN AUTHENTICATION AND SESSION CHECK
  ========================================== */

  useEffect(() => {
    let active = true;
    let generation = 0;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        const currentGeneration = ++generation;

        const isCurrent = () =>
          active &&
          currentGeneration === generation;

        if (!isCurrent()) return;

        setUser(null);
        setLoading(true);
        setJournalLoading(true);
        setJournalError("");
        setJournalStats(initialStats);

        if (
          !currentUser ||
          currentUser.uid !== ADMIN_UID
        ) {
          setLoading(false);

          router.replace("/admin/login");

          return;
        }

        try {
          const response = await fetch(
            "/api/admin/session",
            {
              method: "GET",
              credentials: "include",
              cache: "no-store",
            }
          );

          if (!isCurrent()) return;

          if (!response.ok) {
            await signOut(auth);

            router.replace("/admin/login");

            return;
          }

          setUser(currentUser);
          setLoading(false);

          /* FETCH JOURNAL STATISTICS */

          try {
            const articlesResponse = await fetch(
              "/api/admin/articles",
              {
                method: "GET",
                credentials: "include",
                cache: "no-store",
              }
            );

            if (!articlesResponse.ok) {
              throw new Error(
                "Unable to load journal statistics."
              );
            }

            const data =
              await articlesResponse.json();

            if (!isCurrent()) return;

            if (!Array.isArray(data.articles)) {
              throw new Error(
                "Invalid article response."
              );
            }

            const articles: RecentArticle[] =
              data.articles;

            setJournalStats({
              total: articles.length,

              drafts: articles.filter(
                (article) =>
                  article.status === "draft"
              ).length,

              published: articles.filter(
                (article) =>
                  article.status === "published"
              ).length,

              recent: [...articles]
                .sort((a, b) => {
                  const dateA =
                    Date.parse(a.updatedAt || "") || 0;

                  const dateB =
                    Date.parse(b.updatedAt || "") || 0;

                  return dateB - dateA;
                })
                .slice(0, 5),
            });

          } catch (error) {
            if (isCurrent()) {
              setJournalError(
                error instanceof Error
                  ? error.message
                  : "Unable to load journal activity."
              );
            }
          } finally {
            if (isCurrent()) {
              setJournalLoading(false);
            }
          }

        } catch (error) {
          console.error(
            "Session verification error:",
            error
          );

          if (isCurrent()) {
            setUser(null);

            router.replace("/admin/login");
          }

        } finally {
          if (isCurrent()) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };

  }, [router]);

  /* ==========================================
     SECURE LOGOUT
  ========================================== */

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch(
        "/api/admin/session",
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to clear the admin session. Please try again."
        );
      }

      await signOut(auth);

      router.replace("/admin/login");
      router.refresh();

    } catch (error) {
      console.error("Logout error:", error);

      setLogoutError(
        error instanceof Error
          ? error.message
          : "Logout failed. Please try again."
      );

    } finally {
      setLoggingOut(false);
    }
  }

  /* ==========================================
     AUTHENTICATION LOADING SCREEN
  ========================================== */

  if (loading || !user) {
    return (
      <main className="elevit-paper flex min-h-screen items-center justify-center px-6">

        <div className="text-center">

          <ShieldCheck
            size={35}
            strokeWidth={1.3}
            className="mx-auto text-terracotta"
          />

          <p className="mt-5 elevit-brand text-4xl text-terracotta">
            ELEVIT.
          </p>

          <h1 className="mt-5 font-editorial text-2xl font-bold">
            {loading
              ? "Opening your workspace."
              : "Returning to sign in."}
          </h1>

          <p className="mt-3 text-sm text-graphite">
            Verifying administrator access...
          </p>

        </div>

      </main>
    );
  }

  /* ==========================================
     JOURNAL STATISTICS
  ========================================== */

  const stats = [
    {
      label: "Total articles",
      value: journalStats.total,
      icon: BookOpen,
      color: "text-terracotta",
    },
    {
      label: "Published",
      value: journalStats.published,
      icon: Globe,
      color: "text-sage",
    },
    {
      label: "Drafts",
      value: journalStats.drafts,
      icon: Clock,
      color: "text-[#936B38]",
    },
  ];

  return (
    <main className="elevit-paper min-h-screen">

      {/* ==========================================
          ADMIN HEADER
      ========================================== */}

      <header className="border-b border-pencil bg-paper">

        <div className="mx-auto flex max-w-[1450px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-10">

          <Link
            href="/admin"
            className="inline-block"
          >

            <span className="elevit-brand block text-3xl text-terracotta">
              ELEVIT.
            </span>

            <span className="mt-1 block font-technical text-[10px] uppercase tracking-widest text-graphite">
              Administration
            </span>

          </Link>

          <div className="flex flex-wrap items-center gap-3 sm:gap-6">

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
            >
              View website

              <ArrowUpRight
                size={16}
                aria-hidden="true"
              />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="elevit-secondary disabled:opacity-50"
            >

              <LogOut
                size={17}
                aria-hidden="true"
              />

              {loggingOut
                ? "Signing out..."
                : "Sign out"}

            </button>

          </div>

        </div>

      </header>

      <div className="mx-auto max-w-[1350px] px-5 py-10 sm:px-10 sm:py-16">

        {/* ==========================================
            WELCOME SECTION
        ========================================== */}

        <section className="border-b border-pencil pb-8">

          <div className="flex flex-wrap items-center justify-between gap-3">

            <p className="elevit-label text-terracotta">
              Private workspace / 01
            </p>

            <div className="flex items-center gap-2 text-xs text-sage">

              <ShieldCheck
                size={16}
                aria-hidden="true"
              />

              Administrator verified

            </div>

          </div>

          <h1 className="mt-6 font-editorial text-[clamp(3rem,7vw,6rem)] font-bold leading-[1.05] tracking-[-0.055em] text-ink">

            Your control desk

            <span className="text-terracotta">
              .
            </span>

          </h1>

          <p className="mt-5 max-w-xl text-sm leading-7 text-graphite sm:text-base">

            A place to manage everything you are building,
            writing and sharing through ELEVIT.

          </p>

          <p className="mt-3 break-all text-xs text-graphite">

            Signed in as {user.email}

          </p>

        </section>

        {logoutError && (
          <p
            role="alert"
            className="mt-5 border border-terracotta bg-ivory p-4 text-sm text-terracotta"
          >
            {logoutError}
          </p>
        )}

        {/* ==========================================
            EDITORIAL STUDIO FEATURE
        ========================================== */}

        <section className="mt-8">

          <div className="grid gap-8 bg-[#22241F] p-6 text-[#F6F3EA] sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">

            <div>

              <div className="flex items-center gap-3">

                <BookOpen
                  size={20}
                  strokeWidth={1.5}
                  className="text-[#E5C4A8]"
                />

                <p className="font-technical text-[11px] uppercase tracking-[0.18em] text-[#E5C4A8]">

                  Publication workspace

                </p>

              </div>

              <h2 className="mt-5 font-editorial text-4xl font-bold tracking-tight sm:text-5xl">

                Editorial Studio.

              </h2>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#DCD8CE]">

                Create thoughtful engineering articles,
                organise your drafts and manage the
                ELEVIT Journal from one dedicated workspace.

              </p>

            </div>

            <div className="flex flex-wrap gap-3 lg:flex-col">

              <Link
                href="/admin/journal"
                className="group inline-flex min-h-11 items-center justify-between gap-5 border border-[#F6F3EA] bg-[#F6F3EA] px-5 py-3 text-sm font-semibold text-[#22241F] hover:bg-white"
              >

                Open Studio

                <ArrowUpRight
                  size={19}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                />

              </Link>

              <Link
                href="/admin/journal/new"
                className="inline-flex min-h-11 items-center justify-between gap-5 border border-[#6B6A61] px-5 py-3 text-sm font-medium text-[#F6F3EA] hover:border-[#F6F3EA]"
              >

                New article

                <Plus
                  size={19}
                  aria-hidden="true"
                />

              </Link>

            </div>

          </div>

        </section>

        {/* ==========================================
            JOURNAL CONTENT OVERVIEW
        ========================================== */}

        <section className="mt-12">

          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">

            <div>

              <p className="elevit-label">
                Content overview
              </p>

              <h2 className="mt-3 font-editorial text-3xl font-bold tracking-tight sm:text-4xl">
                Journal at a glance.
              </h2>

            </div>

            <Link
              href="/admin/journal"
              className="elevit-link group"
            >

              Manage articles

              <ArrowRight
                size={17}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />

            </Link>

          </div>

          {journalError && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-pencil bg-ivory p-4">

              <p
                role="alert"
                className="text-sm text-terracotta"
              >
                {journalError}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="elevit-secondary"
              >
                <RefreshCw size={16} />
                Retry
              </button>

            </div>
          )}

          {/* STATISTICS */}

          <div className="grid gap-3 sm:grid-cols-3">

            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="border border-pencil bg-ivory p-6 sm:p-8"
                >

                  <div className="flex items-center justify-between gap-3">

                    <p className="text-sm text-graphite">
                      {stat.label}
                    </p>

                    <Icon
                      size={22}
                      strokeWidth={1.5}
                      className={stat.color}
                      aria-hidden="true"
                    />

                  </div>

                  <p className={`mt-6 font-editorial text-5xl leading-none sm:text-6xl ${stat.color}`}>

                    {journalLoading || journalError
                      ? "—"
                      : stat.value}

                  </p>

                </div>
              );
            })}

          </div>

        </section>

        {/* ==========================================
            RECENT ARTICLE ACTIVITY
        ========================================== */}

        <section className="mt-10 border border-pencil bg-ivory p-5 sm:p-8">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

            <h2 className="font-editorial text-2xl font-bold">
              Recent activity.
            </h2>

            <span className="font-technical text-xs text-graphite">
              JOURNAL
            </span>

          </div>

          {journalLoading ? (

            <div className="flex items-center gap-3 py-7 text-sm text-graphite">

              <RefreshCw
                size={17}
                className="motion-safe:animate-spin"
              />

              Loading journal activity...

            </div>

          ) : journalError ? (

            <p className="py-7 text-sm text-graphite">
              Article activity is currently unavailable.
            </p>

          ) : journalStats.recent.length === 0 ? (

            <p className="py-7 text-sm text-graphite">
              Your recently edited articles will appear here.
            </p>

          ) : (

            <div>

              {journalStats.recent.map((article) => (

                <Link
                  key={article.id}
                  href={`/admin/journal/new?id=${encodeURIComponent(article.id)}`}
                  className="group flex min-h-[80px] items-center gap-4 border-b border-pencil py-4 last:border-b-0"
                >

                  <FileText
                    size={21}
                    strokeWidth={1.5}
                    className="shrink-0 text-terracotta"
                    aria-hidden="true"
                  />

                  <div className="min-w-0 flex-1">

                    <h3 className="break-words font-medium text-ink group-hover:text-terracotta">

                      {article.title}

                    </h3>

                    <p className="mt-2 text-xs text-graphite">

                      Updated {formatDate(article.updatedAt)}

                    </p>

                  </div>

                  <span className={`text-xs font-medium capitalize ${
                    article.status === "published"
                      ? "text-sage"
                      : "text-[#936B38]"
                  }`}>

                    {article.status}

                  </span>

                  <ArrowUpRight
                    size={18}
                    className="shrink-0 text-graphite group-hover:text-terracotta"
                    aria-hidden="true"
                  />

                </Link>

              ))}

            </div>

          )}

          <Link
            href="/admin/journal"
            className="elevit-link mt-5"
          >

            View all articles

            <ArrowRight size={16} />

          </Link>

        </section>

        {/* ==========================================
            ADDITIONAL ADMIN WORKSPACES
        ========================================== */}

        <section className="mt-14">

          <p className="elevit-label">
            Platform management
          </p>

          <h2 className="mt-3 font-editorial text-3xl font-bold tracking-tight sm:text-4xl">
            Other workspaces.
          </h2>

          <div className="mt-7 grid gap-4 md:grid-cols-2">

            {workspaces.map((workspace) => {
              const Icon = workspace.icon;

              const content = (
                <>

                  <div
                    className="absolute inset-y-0 left-0 w-[3px]"
                    style={{
                      backgroundColor: workspace.color,
                    }}
                  />

                  <div className="flex items-start justify-between gap-4">

                    <Icon
                      size={26}
                      strokeWidth={1.5}
                      style={{
                        color: workspace.color,
                      }}
                      aria-hidden="true"
                    />

                    {workspace.available ? (

                      <ArrowUpRight
                        size={20}
                        aria-hidden="true"
                        className="text-graphite"
                      />

                    ) : (

                      <Lock
                        size={17}
                        aria-hidden="true"
                        className="text-graphite"
                      />

                    )}

                  </div>

                  <h3 className="mt-5 font-editorial text-2xl font-bold text-ink">

                    {workspace.title}

                  </h3>

                  <p className="mt-3 text-sm leading-7 text-graphite">

                    {workspace.description}

                  </p>

                  <p className="mt-5 text-xs font-medium text-graphite">

                    {workspace.available
                      ? "Open workspace"
                      : "Planned workspace"}

                  </p>

                </>
              );

              const cardClass =
                "relative block overflow-hidden border border-pencil bg-ivory p-6 sm:p-8";

              return workspace.available ? (

                <Link
                  key={workspace.title}
                  href={workspace.href}
                  className={`${cardClass} hover:border-terracotta`}
                >

                  {content}

                </Link>

              ) : (

                <div
                  key={workspace.title}
                  className={cardClass}
                >

                  {content}

                </div>

              );
            })}

          </div>

        </section>

        {/* ==========================================
            ADMIN FOOTER
        ========================================== */}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-pencil pt-7">

          <div className="flex items-center gap-3 text-sm text-graphite">

            <LayoutDashboard
              size={18}
              className="text-terracotta"
            />

            ELEVIT Administration

          </div>

          <p className="text-xs text-graphite">

            Private workspace · By Elevate Orbit

          </p>

        </footer>

      </div>

    </main>
  );
}
