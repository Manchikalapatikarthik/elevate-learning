
"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  onAuthStateChanged,
  type User,
} from "firebase/auth";

import {
  collection,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";

import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Cpu,
  FileText,
  Loader2,
  LogOut,
  Newspaper,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
  Timer,
  UserRound,
  ListTodo,
} from "lucide-react";

import { auth, db } from "../../firebase";
import { signOutStudent } from "../../lib/studentAuth";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

/* ==========================================
   TYPES
========================================== */

type StudySession = {
  id: string;
  subject: string;
  mode: string;
  durationMinutes: number;
  completedAt: string;
};

type StudyTask = {
  id: string;
  text: string;
  done: boolean;
};

/* ==========================================
   DESIGN CONSTANTS
========================================== */

const PANEL =
  "min-w-0 border border-pencil bg-ivory p-5 sm:p-7";

const LABEL =
  "font-technical text-xs uppercase tracking-[0.16em] text-graphite";

const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 border border-pencil bg-ivory px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-terracotta hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta disabled:cursor-not-allowed disabled:opacity-50";

const SUBJECT_COLORS = [
  "#3566A2",
  "#52745B",
  "#AD493A",
  "#795F91",
  "#936B38",
  "#397B7C",
  "#A35D82",
  "#657345",
  "#676EA3",
  "#B37E45",
];

/* ==========================================
   WORKSPACE LINKS
========================================== */

const workspaceLinks = [
  {
    number: "01",
    title: "The Focus Desk",
    description:
      "Start a focused study session and build your learning rhythm.",
    href: "/study-timer",
    icon: Timer,
    color: "#AD493A",
  },
  {
    number: "02",
    title: "Handwritten Notes",
    description:
      "Explore engineering subjects and organised study resources.",
    href: "/notes",
    icon: BookOpen,
    color: "#3566A2",
  },
  {
    number: "03",
    title: "Technical Journal",
    description:
      "Discover technical explanations, engineering ideas and innovations.",
    href: "/blog",
    icon: Newspaper,
    color: "#795F91",
  },
  {
    number: "04",
    title: "The Build Log",
    description:
      "Explore practical engineering and learning beyond textbooks.",
    href: "/projects",
    icon: Cpu,
    color: "#52745B",
  },
];

/* ==========================================
   HELPERS
========================================== */

function dateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatMinutes(minutes: number) {
  const seconds = Number.isFinite(minutes)
    ? Math.max(0, Math.round(minutes * 60)) : 0;

  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds % 3600 / 60);
  const s = seconds % 60;

  return [
    h ? h + 'h' : '',
    m ? m + 'm' : '',
    s ? s + 's' : ''
  ].filter(Boolean).join(' ') || '0m';
}

function convertFirestoreDate(
  value: unknown
): string | null {
  try {
    let date: Date;

    if (
      value &&
      typeof value === "object" &&
      "toDate" in value &&
      typeof value.toDate === "function"
    ) {
      date = value.toDate();
    } else if (typeof value === "string") {
      date = new Date(value);
    } else if (value instanceof Date) {
      date = value;
    } else {
      return null;
    }

    if (!Number.isFinite(date.getTime())) {
      return null;
    }

    return date.toISOString();
  } catch {
    return null;
  }
}

function getSubjectColor(subject: string) {
  let hash = 0;

  for (let i = 0; i < subject.length; i++) {
    hash =
      (hash * 31 + subject.charCodeAt(i)) >>> 0;
  }

  return SUBJECT_COLORS[
    hash % SUBJECT_COLORS.length
  ];
}

/* ==========================================
   PROFILE AVATAR
========================================== */

function ProfileAvatar({ user }: { user: User }) {
  const [imageFailed, setImageFailed] =
    useState(false);

  const name =
    user.displayName || "ELEVIT Student";

  const photo =
    user.photoURL?.startsWith("https://")
      ? user.photoURL
      : null;

  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-pencil bg-desk-warm">

      {photo && !imageFailed ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={photo}
          alt=""
          width={64}
          height={64}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="font-editorial text-2xl font-bold text-terracotta">
          {name.trim().charAt(0).toUpperCase() || "E"}
        </span>
      )}

    </div>
  );
}

/* ==========================================
   STUDENT DASHBOARD
========================================== */

function StudentDesk({ user }: { user: User }) {
  const router = useRouter();

  const [sessions, setSessions] =
    useState<StudySession[]>([]);

  const [loadingHistory, setLoadingHistory] =
    useState(true);

  const [historyError, setHistoryError] =
    useState("");

  const [refreshVersion, setRefreshVersion] =
    useState(0);

  const [signingOut, setSigningOut] =
    useState(false);

  const [signOutError, setSignOutError] =
    useState("");

  const [todayKey, setTodayKey] =
    useState(() => dateKey(new Date()));

  const [dailyGoal, setDailyGoal] =
    useState(60);

  const [tasks, setTasks] =
    useState<StudyTask[]>([]);

  const displayName =
    user.displayName?.trim() || "ELEVIT Student";

  const firstName =
    user.displayName?.trim().split(/\s+/)[0] || "";

  /* ==========================================
     LOAD FIREBASE STUDY HISTORY
  ========================================== */

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoadingHistory(true);
      setHistoryError("");

      try {
        const sessionsRef = collection(
          db,
          "users",
          user.uid,
          "studySessions"
        );

        const sessionsQuery = query(
          sessionsRef,
          orderBy("completedAt", "desc")
        );

        const snapshot =
          await getDocs(sessionsQuery);

        const records: StudySession[] = [];

        for (const document of snapshot.docs) {
          const data = document.data();

          const completedAt =
            convertFirestoreDate(data.completedAt);

          if (
            !completedAt ||
            typeof data.durationMinutes !== "number" ||
            !Number.isFinite(data.durationMinutes) ||
            data.durationMinutes <= 0
          ) {
            continue;
          }

          records.push({
            id: document.id,

            subject:
              typeof data.subject === "string"
                ? data.subject.trim() || "General Study"
                : "General Study",

            mode:
              typeof data.mode === "string"
                ? data.mode
                : "Pomodoro",

            durationMinutes:
              data.durationMinutes,

            completedAt,
          });
        }

        if (!cancelled) {
          setSessions(records);
        }

      } catch (error) {
        console.error(
          "Could not load dashboard:",
          error
        );

        if (!cancelled) {
          setHistoryError(
            "Could not load your study history. Please try refreshing."
          );
        }

      } finally {
        if (!cancelled) {
          setLoadingHistory(false);
        }
      }
    }

    void loadHistory();

    return () => {
      cancelled = true;
    };

  }, [user.uid, refreshVersion]);

  /* ==========================================
     FOCUS DESK INTEGRATION
  ========================================== */

  useEffect(() => {
    function loadLocalProgress() {
      const currentDay = dateKey(new Date());

      setTodayKey(currentDay);

      try {
        const settings = JSON.parse(
          localStorage.getItem(
            `elevit-focus-settings:${user.uid}`
          ) || "{}"
        );

        const goal = settings.dailyGoal;

        setDailyGoal(
          typeof goal === "number" &&
          Number.isFinite(goal) &&
          goal >= 15 &&
          goal <= 720
            ? Math.round(goal)
            : 60
        );

      } catch {
        setDailyGoal(60);
      }

      try {
        const storedTasks = JSON.parse(
          localStorage.getItem(
            `elevit-focus-tasks:${user.uid}:${currentDay}`
          ) || "[]"
        );

        setTasks(
          Array.isArray(storedTasks)
            ? storedTasks.filter(
                (item): item is StudyTask =>
                  item &&
                  typeof item.id === "string" &&
                  typeof item.text === "string" &&
                  typeof item.done === "boolean"
              )
            : []
        );

      } catch {
        setTasks([]);
      }
    }

    loadLocalProgress();

    window.addEventListener(
      "focus",
      loadLocalProgress
    );

    window.addEventListener(
      "storage",
      loadLocalProgress
    );

    const interval = window.setInterval(
      loadLocalProgress,
      15000
    );

    return () => {
      window.removeEventListener(
        "focus",
        loadLocalProgress
      );

      window.removeEventListener(
        "storage",
        loadLocalProgress
      );

      window.clearInterval(interval);
    };

  }, [user.uid]);

  /* ==========================================
     STUDY STATISTICS
  ========================================== */

  const stats = useMemo(() => {
    const today = new Date(
      `${todayKey}T00:00:00`
    );

    const monday = new Date(today);

    const offset =
      monday.getDay() === 0
        ? 6
        : monday.getDay() - 1;

    monday.setDate(
      monday.getDate() - offset
    );

    const nextMonday = new Date(monday);

    nextMonday.setDate(
      monday.getDate() + 7
    );

    let todayMinutes = 0;
    let weekMinutes = 0;
    let totalMinutes = 0;

    const subjects = new Map<string, number>();

    for (const session of sessions) {
      const date =
        new Date(session.completedAt);

      totalMinutes +=
        session.durationMinutes;

      if (dateKey(date) === todayKey) {
        todayMinutes +=
          session.durationMinutes;
      }

      if (
        date >= monday &&
        date < nextMonday
      ) {
        weekMinutes +=
          session.durationMinutes;
      }

      subjects.set(
        session.subject,

        (subjects.get(session.subject) || 0) +
          session.durationMinutes
      );
    }

    const subjectStats =
      [...subjects.entries()].sort(
        (a, b) => b[1] - a[1]
      );

    const weeklyData = [
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun",
    ].map((day, index) => {
      const date = new Date(monday);

      date.setDate(
        monday.getDate() + index
      );

      const key = dateKey(date);

      const minutes = sessions
        .filter(
          (session) =>
            dateKey(
              new Date(session.completedAt)
            ) === key
        )
        .reduce(
          (sum, session) =>
            sum + session.durationMinutes,
          0
        );

      return {
        day,
        key,
        minutes,
        isToday: key === todayKey,
      };
    });

    return {
      todayMinutes,
      weekMinutes,
      totalMinutes,
      subjectStats,
      weeklyData,
    };

  }, [sessions, todayKey]);

  const maxWeeklyMinutes = Math.max(
    60,
    ...stats.weeklyData.map(
      (day) => day.minutes
    )
  );

  const maxSubjectMinutes = Math.max(
    1,
    ...stats.subjectStats.map(
      ([, minutes]) => minutes
    )
  );

  const goalProgress = Math.min(
    100,
    (stats.todayMinutes / dailyGoal) * 100
  );

  const completedTasks =
    tasks.filter((task) => task.done).length;

  const historyAvailable =
    !loadingHistory && !historyError;

  /* ==========================================
     SIGN OUT
  ========================================== */

  async function handleSignOut() {
    if (signingOut) return;

    setSigningOut(true);
    setSignOutError("");

    try {
      await signOutStudent();

      router.replace("/login");

    } catch (error) {
      console.error(
        "Could not sign out:",
        error
      );

      setSignOutError(
        "Could not sign out. Please try again."
      );

    } finally {
      setSigningOut(false);
    }
  }

  /* ==========================================
     PAGE UI
  ========================================== */

  return (
    <div className="elevit-paper min-h-screen">

      <Navbar />

      <main className="mx-auto max-w-[1350px] px-5 pb-14 pt-[125px] sm:px-10 lg:px-16 lg:pt-[145px]">

        {/* HERO */}

        <section className="border-b border-pencil pb-10">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <p className="elevit-label text-terracotta">
              My Study Desk / ELEVIT
            </p>

            <p className="flex items-center gap-2 text-xs text-graphite">

              <CalendarDays size={16} aria-hidden="true" />

              {new Date(
                `${todayKey}T00:00:00`
              ).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}

            </p>

          </div>

          <div className="mt-6 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">

            <div className="min-w-0">

              <h1 className="break-words font-editorial text-[clamp(2.8rem,6vw,5.5rem)] font-bold leading-tight tracking-[-0.055em] text-ink">

                Welcome back

                {firstName && (
                  <span className="text-terracotta">
                    {`, ${firstName}`}
                  </span>
                )}

                <span className="text-terracotta">.</span>

              </h1>

              <p className="mt-4 max-w-xl text-base leading-8 text-graphite">
                What are we learning today?
                Make a little progress, one step at a time.
              </p>

            </div>

            <div className="flex min-w-0 items-center gap-4 border-l-2 border-pencil pl-5">

              <ProfileAvatar
                key={user.photoURL || user.uid}
                user={user}
              />

              <div className="min-w-0">

                <p className="break-words text-sm font-semibold">
                  {displayName}
                </p>

                <p className="mt-1 break-all text-xs text-graphite">
                  {user.email}
                </p>

                <p className="mt-2 text-xs text-sage">
                  ELEVIT Student
                </p>

              </div>

            </div>

          </div>

        </section>

        {/* HISTORY STATUS */}

        {historyError && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-4 border-l-4 border-terracotta bg-ivory p-5 text-sm"
          >

            <p>{historyError}</p>

            <button
              type="button"
              onClick={() =>
                setRefreshVersion((value) => value + 1)
              }
              className={BUTTON}
            >
              <RefreshCw size={16} />
              Try again
            </button>

          </div>
        )}

        {/* SUMMARY STATISTICS */}

        <section className="py-9">

          <div className="mb-4 flex items-center justify-between gap-3">

            <p className={LABEL}>
              Your study overview
            </p>

            <button
              type="button"
              onClick={() =>
                setRefreshVersion((value) => value + 1)
              }
              disabled={loadingHistory}
              className={BUTTON}
            >

              <RefreshCw
                size={15}
                className={
                  loadingHistory
                    ? "motion-safe:animate-spin"
                    : ""
                }
              />

              Refresh

            </button>

          </div>

          <div className="grid grid-cols-2 border-l border-t border-pencil lg:grid-cols-4">

            {[
              {
                label: "Today",
                value: formatMinutes(stats.todayMinutes),
                icon: Clock3,
                color: "#AD493A",
              },
              {
                label: "This week",
                value: formatMinutes(stats.weekMinutes),
                icon: CalendarDays,
                color: "#52745B",
              },
              {
                label: "Total study",
                value: formatMinutes(stats.totalMinutes),
                icon: BarChart3,
                color: "#3566A2",
              },
              {
                label: "Sessions",
                value: String(sessions.length),
                icon: CheckCircle2,
                color: "#795F91",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="min-w-0 border-b border-r border-pencil bg-ivory p-5 sm:p-7"
                >

                  <Icon
                    size={23}
                    strokeWidth={1.4}
                    style={{ color: item.color }}
                    aria-hidden="true"
                  />

                  <p className={`${LABEL} mt-5`}>
                    {item.label}
                  </p>

                  <p className="mt-3 break-words font-editorial text-3xl font-bold tabular-nums sm:text-4xl">
                    {historyAvailable
                      ? item.value
                      : "—"}
                  </p>

                </div>
              );
            })}

          </div>

        </section>

        {/* DAILY GOAL AND CHECKLIST */}

        <section className="grid gap-5 pb-12 lg:grid-cols-2">

          <div className={PANEL}>

            <div className="flex items-center gap-3">

              <Target
                size={23}
                strokeWidth={1.5}
                className="text-terracotta"
              />

              <p className={LABEL}>
                Today&apos;s study goal
              </p>

            </div>

            <p className="mt-5 font-editorial text-4xl font-bold tabular-nums">

              {historyAvailable
                ? formatMinutes(stats.todayMinutes)
                : "—"}

              <span className="text-lg font-normal text-graphite">
                {" / "}
                {dailyGoal} min
              </span>

            </p>

            <div
              role="progressbar"
              aria-label="Daily study goal"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={
                historyAvailable
                  ? Math.round(goalProgress)
                  : undefined
              }
              className="mt-5 h-2 overflow-hidden bg-pencil"
            >

              <div
                className="h-full bg-sage motion-safe:transition-all"
                style={{
                  width: `${
                    historyAvailable
                      ? goalProgress
                      : 0
                  }%`,
                }}
              />

            </div>

            <p className="mt-3 text-xs leading-6 text-graphite">

              {loadingHistory
                ? "Loading your progress..."
                : historyError
                  ? "Your progress is currently unavailable."
                  : goalProgress >= 100
                    ? "Daily goal achieved. Great work!"
                    : `${Math.round(goalProgress)}% of your daily goal completed.`}

            </p>

            <Link
              href="/study-timer"
              className="elevit-link group mt-6 inline-flex min-h-11 items-center gap-2"
            >

              Start a focus session

              <ArrowUpRight
                size={17}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              />

            </Link>

          </div>

          <div className={PANEL}>

            <div className="flex items-center gap-3">

              <ListTodo
                size={23}
                strokeWidth={1.5}
                className="text-terracotta"
              />

              <p className={LABEL}>
                Today&apos;s checklist
              </p>

            </div>

            <p className="mt-5 font-editorial text-4xl font-bold tabular-nums">

              {completedTasks}

              <span className="text-lg font-normal text-graphite">
                {" / "}
                {tasks.length} completed
              </span>

            </p>

            {tasks.length === 0 ? (

              <p className="mt-5 text-sm leading-6 text-graphite">
                No study tasks added for today.
                Plan what you want to accomplish in
                the Focus Desk.
              </p>

            ) : (

              <ul className="mt-5 space-y-3">

                {tasks.slice(0, 4).map((task) => (

                  <li
                    key={task.id}
                    className="flex items-start gap-3 text-sm"
                  >

                    {task.done ? (
                      <CheckCircle2
                        size={17}
                        className="mt-0.5 shrink-0 text-sage"
                      />
                    ) : (
                      <span className="mt-1 h-3.5 w-3.5 shrink-0 border border-graphite" />
                    )}

                    <span className={`break-words ${
                      task.done
                        ? "text-graphite line-through"
                        : "text-ink"
                    }`}>

                      {task.text}

                    </span>

                  </li>

                ))}

              </ul>

            )}

            {tasks.length > 4 && (
              <p className="mt-3 text-xs text-graphite">
                {tasks.length - 4} more tasks
              </p>
            )}

            <Link
              href="/study-timer"
              className="elevit-link group mt-6 inline-flex min-h-11 items-center gap-2"
            >

              Manage study tasks

              <ArrowUpRight
                size={17}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
              />

            </Link>

            <p className="mt-2 text-xs text-graphite">
              Checklist and goal settings are stored
              in this browser.
            </p>

          </div>

        </section>

        {/* LEARNING WORKSPACE */}

        <section className="border-y border-pencil py-12">

          <p className="elevit-label text-terracotta">
            01 / Your workspace
          </p>

          <h2 className="mt-4 font-editorial text-4xl font-bold tracking-tight sm:text-5xl">
            Continue learning.
          </h2>

          <div className="mt-8 border-t border-pencil">

            {workspaceLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  href={item.href}
                  key={item.href}
                  className="group grid min-h-24 grid-cols-[40px_1fr_22px] items-center gap-3 border-b border-pencil py-5 transition-colors hover:bg-ivory focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta sm:grid-cols-[55px_1fr_1fr_30px] sm:gap-5"
                >

                  <Icon
                    size={26}
                    strokeWidth={1.4}
                    style={{ color: item.color }}
                    aria-hidden="true"
                  />

                  <div
                    className="border-l-[3px] pl-4"
                    style={{
                      borderColor: item.color,
                    }}
                  >

                    <p className="font-technical text-[10px] text-graphite">
                      {item.number} /
                    </p>

                    <h3 className="mt-1 font-editorial text-xl font-bold group-hover:text-terracotta sm:text-2xl">
                      {item.title}
                    </h3>

                  </div>

                  <p className="col-start-2 row-start-2 text-sm leading-6 text-graphite sm:col-start-3 sm:row-start-1">
                    {item.description}
                  </p>

                  <ArrowUpRight
                    size={21}
                    aria-hidden="true"
                    className="col-start-3 row-start-1 text-terracotta motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1 sm:col-start-4"
                  />

                </Link>
              );
            })}

          </div>

        </section>

        {/* STUDY JOURNAL */}

        <section className="py-14">

          <p className="elevit-label text-terracotta">
            02 / Your study journal
          </p>

          <h2 className="mt-4 font-editorial text-4xl font-bold tracking-tight sm:text-5xl">
            A record of your progress.
          </h2>

          <p className="mt-4 text-sm leading-7 text-graphite">
            See how your study habits develop over time.
          </p>

          {loadingHistory ? (

            <div
              role="status"
              className="mt-8 flex items-center justify-center gap-3 border border-pencil bg-ivory p-10 text-sm text-graphite"
            >

              <Loader2
                size={20}
                className="motion-safe:animate-spin"
              />

              Loading your study history...

            </div>

          ) : historyError ? (

            <p className="mt-8 border border-pencil bg-ivory p-6 text-sm text-graphite">
              Study history is unavailable. Use the
              refresh button above to try again.
            </p>

          ) : (

            <>

              {/* WEEKLY ACTIVITY */}

              <div className={`${PANEL} mt-8`}>

                <div className="flex flex-wrap items-center justify-between gap-4">

                  <div>

                    <p className={LABEL}>
                      Weekly activity
                    </p>

                    <h3 className="mt-3 font-editorial text-2xl font-bold">
                      Seven days of learning.
                    </h3>

                  </div>

                  <p className="font-editorial text-2xl font-bold text-terracotta">
                    {formatMinutes(stats.weekMinutes)}
                  </p>

                </div>

                <div className="mt-8 grid grid-cols-7 gap-2 sm:gap-5">

                  {stats.weeklyData.map((day) => (

                    <div
                      key={day.key}
                      className="flex min-w-0 flex-col items-center"
                    >

                      <p className="mb-3 text-[10px] tabular-nums text-graphite sm:text-xs">
                        {formatMinutes(day.minutes)}
                      </p>

                      <div
                        role="img"
                        aria-label={`${day.day}: ${formatMinutes(day.minutes)}`}
                        className="flex h-36 w-full max-w-[65px] items-end bg-desk-muted sm:h-52"
                      >

                        <div
                          className="w-full motion-safe:transition-all"
                          style={{
                            height: `${
                              (day.minutes /
                                maxWeeklyMinutes) * 100
                            }%`,

                            backgroundColor:
                              day.isToday
                                ? "#AD493A"
                                : "#52745B",
                          }}
                        />

                      </div>

                      <p className={`mt-3 text-[10px] font-medium sm:text-xs ${
                        day.isToday
                          ? "text-terracotta"
                          : "text-graphite"
                      }`}>

                        {day.day}

                      </p>

                    </div>

                  ))}

                </div>

                {stats.weekMinutes === 0 && (
                  <p className="mt-6 text-center text-xs italic text-graphite">
                    Complete a study session to see
                    your weekly progress.
                  </p>
                )}

              </div>

              {/* SUBJECT STATISTICS */}

              <div className={`${PANEL} mt-6`}>

                <p className={LABEL}>
                  Subject-wise study time
                </p>

                <h3 className="mt-3 font-editorial text-2xl font-bold">
                  Where your time goes.
                </h3>

                <p className="mt-2 text-sm text-graphite">
                  {stats.subjectStats.length} subjects studied
                </p>

                {stats.subjectStats.length === 0 ? (

                  <div className="py-10 text-center">

                    <BookOpen
                      size={28}
                      strokeWidth={1.4}
                      className="mx-auto text-graphite"
                    />

                    <p className="mt-4 text-sm text-graphite">
                      Complete your first study session
                      to see your subject progress.
                    </p>

                  </div>

                ) : (

                  <div className="mt-7 space-y-6">

                    {stats.subjectStats
                      .slice(0, 6)
                      .map(([subject, minutes], index) => (

                        <div key={subject}>

                          <div className="mb-3 flex items-start justify-between gap-3">

                            <div className="flex min-w-0 items-start gap-3">

                              <span className="font-technical text-xs text-graphite">
                                {String(index + 1).padStart(2, "0")}.
                              </span>

                              <span className="break-words text-sm font-medium">
                                {subject}
                              </span>

                            </div>

                            <span className="shrink-0 text-xs tabular-nums text-graphite">

                              {formatMinutes(minutes)}

                            </span>

                          </div>

                          <div className="h-2 overflow-hidden bg-pencil">

                            <div
                              className="h-full motion-safe:transition-all"
                              style={{
                                width: `${
                                  (minutes /
                                    maxSubjectMinutes) * 100
                                }%`,

                                backgroundColor:
                                  getSubjectColor(subject),
                              }}
                            />

                          </div>

                        </div>

                      ))}

                  </div>

                )}

                <Link
                  href="/study-timer"
                  className="elevit-link group mt-7 inline-flex min-h-11 items-center gap-2"
                >

                  View detailed study statistics

                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                  />

                </Link>

              </div>

              {/* RECENT SESSIONS */}

              <div className={`${PANEL} mt-6`}>

                <p className={LABEL}>
                  Recent study sessions
                </p>

                <h3 className="mt-3 font-editorial text-2xl font-bold">
                  Your study log.
                </h3>

                {sessions.length === 0 ? (

                  <p className="py-8 text-sm italic text-graphite">
                    No completed study sessions yet.
                  </p>

                ) : (

                  <div className="mt-6">

                    {sessions.slice(0, 10).map((session) => (

                      <article
                        key={session.id}
                        className="flex items-start justify-between gap-4 border-b border-pencil py-4 last:border-b-0"
                      >

                        <div className="flex min-w-0 items-start gap-3">

                          <span
                            className="mt-1.5 h-2.5 w-2.5 shrink-0"
                            style={{
                              backgroundColor:
                                getSubjectColor(
                                  session.subject
                                ),
                            }}
                          />

                          <div className="min-w-0">

                            <p className="break-words text-sm font-medium">
                              {session.subject}
                            </p>

                            <p className="mt-2 text-xs leading-5 text-graphite">

                              {session.mode}

                              {" · "}

                              {new Date(
                                session.completedAt
                              ).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })}

                            </p>

                          </div>

                        </div>

                        <p className="shrink-0 text-sm font-medium tabular-nums">
                          {formatMinutes(
                            session.durationMinutes
                          )}
                        </p>

                      </article>

                    ))}

                  </div>

                )}

              </div>

            </>

          )}

        </section>

        {/* FUTURE LEARNING TOOLS */}

        <section className="border-y border-pencil py-12">

          <p className="elevit-label text-terracotta">
            03 / What comes next
          </p>

          <h2 className="mt-4 font-editorial text-4xl font-bold tracking-tight">
            More ways to learn.
          </h2>

          <div className="mt-7 grid gap-5 md:grid-cols-2">

            {[
              {
                title: "My Tests",
                description:
                  "Personalised practice tests, results and subject-wise performance analysis.",
                icon: FileText,
              },
              {
                title: "ELEVIT AI",
                description:
                  "Resolve doubts, learn from your study materials and generate personalised tests.",
                icon: Sparkles,
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="border border-dashed border-pencil bg-paper p-6 sm:p-8"
                >

                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <Icon
                      size={27}
                      strokeWidth={1.4}
                      className="text-graphite"
                      aria-hidden="true"
                    />

                    <span className="font-technical text-[10px] uppercase tracking-wider text-graphite">
                      Coming soon
                    </span>

                  </div>

                  <h3 className="mt-6 font-editorial text-2xl font-bold">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-graphite">
                    {item.description}
                  </p>

                </article>
              );
            })}

          </div>

        </section>

        {/* ACCOUNT MANAGEMENT */}

        <section className="py-14">

          <p className="elevit-label text-terracotta">
            04 / My account
          </p>

          <h2 className="mt-4 font-editorial text-4xl font-bold tracking-tight">
            Your personal space.
          </h2>

          <div className={`${PANEL} mt-8`}>

            <div className="flex flex-wrap items-center gap-5">

              <ProfileAvatar
                key={user.photoURL || user.uid}
                user={user}
              />

              <div className="min-w-0 flex-1">

                <p className="break-words font-editorial text-2xl font-bold">
                  {displayName}
                </p>

                <p className="mt-2 break-all text-sm text-graphite">
                  {user.email}
                </p>

              </div>

              <button
                type="button"
                disabled={signingOut}
                onClick={() => void handleSignOut()}
                className={BUTTON}
              >

                {signingOut ? (
                  <Loader2
                    size={17}
                    className="motion-safe:animate-spin"
                  />
                ) : (
                  <LogOut size={17} />
                )}

                {signingOut
                  ? "Signing out..."
                  : "Sign out"}

              </button>

            </div>

            {signOutError && (
              <p
                role="alert"
                className="mt-5 text-sm text-terracotta"
              >
                {signOutError}
              </p>
            )}

            <div className="mt-7 border-t border-pencil pt-5">

              <div className="flex items-start gap-3">

                <ShieldCheck
                  size={22}
                  strokeWidth={1.5}
                  className="mt-1 shrink-0 text-sage"
                />

                <div>

                  <p className="text-sm font-medium">
                    Privacy and account support
                  </p>

                  <p className="mt-2 max-w-xl text-xs leading-6 text-graphite">
                    Review our privacy policy or contact
                    ELEVIT for help with your account
                    and personal information.
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">

                    <Link
                      href="/privacy-policy"
                      className="elevit-link inline-flex min-h-11 items-center gap-2 text-sm"
                    >
                      Privacy Policy
                      <ArrowUpRight size={15} />
                    </Link>

                    <Link
                      href="/contact"
                      className="elevit-link inline-flex min-h-11 items-center gap-2 text-sm"
                    >
                      Account support
                      <ArrowUpRight size={15} />
                    </Link>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* CLOSING MESSAGE */}

        <section className="border-y border-pencil py-12 text-center">

          <p className="elevit-label text-terracotta">
            A reminder from the desk
          </p>

          <p className="mt-5 font-editorial text-4xl font-bold italic tracking-tight sm:text-5xl">

            Learn a little.
            <br />

            <span className="text-terracotta">
              Grow a little.
            </span>

          </p>

        </section>

      </main>

      <Footer />

    </div>
  );
}

/* ==========================================
   AUTHENTICATION GATE
========================================== */

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] =
    useState<User | null>(null);

  const [checking, setChecking] =
    useState(true);

  const [authError, setAuthError] =
    useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,

      (currentUser) => {
        setUser(currentUser);
        setChecking(false);
        setAuthError("");

        if (!currentUser) {
          router.replace("/login");
        }
      },

      () => {
        setUser(null);
        setChecking(false);

        setAuthError(
          "Unable to verify your account. Please sign in again."
        );
      }
    );

    return unsubscribe;

  }, [router]);

  if (checking || !user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper px-5 text-center text-ink">

        <UserRound
          size={36}
          strokeWidth={1.3}
          className="text-terracotta"
        />

        {authError ? (

          <>

            <p role="alert" className="text-sm text-terracotta">
              {authError}
            </p>

            <Link href="/login" className={BUTTON}>
              Return to sign in
            </Link>

          </>

        ) : (

          <div
            role="status"
            className="flex items-center gap-3 text-sm text-graphite"
          >

            <Loader2
              size={19}
              className="motion-safe:animate-spin"
            />

            {checking
              ? "Preparing your study desk..."
              : "Redirecting to sign in..."}

          </div>

        )}

      </main>
    );
  }

  return (
    <StudentDesk
      key={user.uid}
      user={user}
    />
  );
}
