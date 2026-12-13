
"use client";

import DeskLink from "next/link";
import { usePathname as useDeskPath } from "next/navigation";
import { useStudyPresence } from "../clans/Presence";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle2,
  Clock3,
  BarChart3,
  BookOpen,
  Loader2,
  CalendarDays,
  Maximize,
  Minimize,
  Trash2,
  Volume2,
  VolumeX,
  Target,
  ArrowRight,
} from "lucide-react";

import {
  onAuthStateChanged,
  type User,
} from "firebase/auth";

import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import { auth, db } from "../../firebase";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StudyHourglass from "../components/StudyHourglass";

/* ==========================================
   TYPES
========================================== */

type Mode =
  | "Pomodoro"
  | "Deep Study"
  | "Custom"
  | "Short Break"
  | "Long Break"
  | "Hourglass";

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

type PendingSession = StudySession;

/* ==========================================
   TIMER MODES
========================================== */

const TIMER_MODES: {
  name: Mode;
  minutes: number;
  description: string;
}[] = [
  {
    name: "Pomodoro",
    minutes: 25,
    description: "Focused study",
  },
  {
    name: "Deep Study",
    minutes: 50,
    description: "Extended focus",
  },
  {
    name: "Custom",
    minutes: 30,
    description: "Your own rhythm",
  },
  {
    name: "Hourglass",
    minutes: 0,
    description: "Study at your own pace",
  },
  {
    name: "Short Break",
    minutes: 5,
    description: "A little rest",
  },
  {
    name: "Long Break",
    minutes: 15,
    description: "Recharge",
  },
];

/* ==========================================
   SUBJECTS
========================================== */

const SUBJECTS = [
  "Matrices and Calculus",
  "Physics",
  "Engineering Drawing and Design",
  "Electrical Technology",
  "Problem Solving Techniques using C",
  "Electronic Devices",
  "Technical English",
  "Advanced Calculus and Statistics",
  "Chemistry",
  "Electrical Circuits and Network Analysis",
  "Python Programming",
  "Digital Logic Circuits",
  "Transform Techniques and Complex Analysis",
  "Electronic Circuits",
  "Signals and Systems",
  "Electromagnetic Field Theory",
  "Data Structures using C",
  "Universal Human Values",
  "Fourier Series and Numerical Methods",
  "Probability and Random Process",
  "Analog Integrated Circuits",
  "Analog and Digital Communication",
  "Digital Signal Processing",
  "Design Thinking and Innovations",
  "Smart Antenna Systems",
  "CMOS VLSI Design",
  "Control Systems",
  "Microprocessor and Microcontroller",
  "Industry 5.0 for Electronics Engineers",
  "Computer Networks",
  "HDL Digital Design",
  "Embedded Systems",
  "Microwave and Optical Communication",
  "Cognitive IoT",
  "Project Work Phase I",
  "Professional Elective 5",
  "Professional Elective 6",
  "Project Work Phase II",
];

/* ==========================================
   COLOUR PALETTE
========================================== */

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

const BUTTON =
  "inline-flex min-h-11 items-center justify-center gap-2 border border-pencil bg-ivory px-4 py-2 text-sm text-ink transition-colors hover:border-terracotta hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta disabled:cursor-not-allowed disabled:opacity-40";

const PRIMARY_BUTTON =
  "inline-flex min-h-12 items-center justify-center gap-3 bg-desk-accent-fill px-7 py-3 font-medium text-white transition-colors hover:bg-desk-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta disabled:cursor-not-allowed disabled:opacity-40";

const PANEL =
  "min-w-0 border border-pencil bg-ivory p-5 sm:p-7";

const LABEL =
  "font-technical text-xs uppercase tracking-[0.16em] text-graphite";

/* ==========================================
   UTILITY FUNCTIONS
========================================== */

function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));

  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    seconds
  ).padStart(2, "0")}`;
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

function dateKey(date: Date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date) {
  const monday = new Date(date);

  const offset =
    monday.getDay() === 0
      ? 6
      : monday.getDay() - 1;

  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - offset);

  return monday;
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

    } else if (value instanceof Date) {
      date = value;

    } else if (typeof value === "string") {
      date = new Date(value);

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

  for (let index = 0; index < subject.length; index++) {
    hash =
      (hash * 31 + subject.charCodeAt(index)) >>> 0;
  }

  return SUBJECT_COLORS[
    hash % SUBJECT_COLORS.length
  ];
}

function isBreakMode(mode: Mode) {
  return (
    mode === "Short Break" ||
    mode === "Long Break"
  );
}

/* ==========================================
   TIMER DIAL
========================================== */

function TimerDial({
  timeLeft,
  totalSeconds,
  mode,
  running,
  saving,
  finished,
}: {
  timeLeft: number;
  totalSeconds: number;
  mode: Mode;
  running: boolean;
  saving: boolean;
  finished: boolean;
}) {
  const radius = 129;

  const circumference =
    2 * Math.PI * radius;

  const progress =
    totalSeconds > 0
      ? Math.min(
          1,
          Math.max(
            0,
            (totalSeconds - timeLeft) / totalSeconds
          )
        )
      : 0;

  const accent = isBreakMode(mode)
    ? "#52745B"
    : "#AD493A";

  const status = saving
    ? "Saving your session"
    : running
      ? isBreakMode(mode)
        ? "Enjoy your break"
        : "Stay focused"
      : finished
        ? "Session ended"
        : progress > 0
          ? "Paused"
          : "Ready when you are";

  return (
    <div className="mx-auto w-full max-w-[360px]">

      <div className="relative aspect-square">

        <svg
          viewBox="0 0 300 300"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full"
        >

          <circle
            cx="150"
            cy="150"
            r="129"
            fill="var(--elevit-paper)"
            stroke="var(--elevit-pencil)"
            strokeWidth="1.5"
          />

          <circle
            cx="150"
            cy="150"
            r="108"
            fill="none"
            stroke="var(--elevit-pencil)"
            strokeWidth="0.8"
          />

          {Array.from(
            { length: 60 },
            (_, index) => {
              const angle =
                (index * Math.PI) / 30;

              const outerRadius = 119;

              const innerRadius =
                index % 5 === 0
                  ? 108
                  : 114;

              return (
                <line
                  key={index}
                  x1={
                    150 +
                    Math.sin(angle) * outerRadius
                  }
                  y1={
                    150 -
                    Math.cos(angle) * outerRadius
                  }
                  x2={
                    150 +
                    Math.sin(angle) * innerRadius
                  }
                  y2={
                    150 -
                    Math.cos(angle) * innerRadius
                  }
                  stroke={
                    index % 5 === 0
                      ? "var(--elevit-graphite)"
                      : "var(--elevit-pencil)"
                  }
                  strokeWidth={
                    index % 5 === 0
                      ? 1.5
                      : 1
                  }
                />
              );
            }
          )}

          <circle
            cx="150"
            cy="150"
            r={radius}
            fill="none"
            stroke={accent}
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={
              circumference * (1 - progress)
            }
            transform="rotate(-90 150 150)"
            className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-700"
          />

          <circle
            cx="150"
            cy="21"
            r="4"
            fill={accent}
          />

        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center">

          <p className="font-technical text-[10px] uppercase tracking-[0.2em] text-graphite sm:text-xs">
            {mode}
          </p>

          <div
            role="timer"
            aria-label={`${formatTime(timeLeft)} remaining`}
            className="mt-3 font-editorial text-[clamp(2.6rem,10vw,4.5rem)] font-bold leading-none tracking-[-0.06em] text-ink tabular-nums"
          >
            {formatTime(timeLeft)}
          </div>

          <p className="mt-4 text-xs text-graphite">
            {status}
          </p>

        </div>

      </div>

      <div className="mx-auto mt-3 max-w-[250px]">

        <div className="mb-2 flex justify-between font-technical text-[10px] uppercase tracking-wider text-graphite">

          <span>Progress</span>

          <span>
            {Math.round(progress * 100)}%
          </span>

        </div>

        <div
          role="progressbar"
          aria-label="Session progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          className="h-[5px] overflow-hidden bg-pencil"
        >

          <div
            className="h-full motion-safe:transition-all"
            style={{
              width: `${progress * 100}%`,
              backgroundColor: accent,
            }}
          />

        </div>

      </div>

    </div>
  );
}

/* ==========================================
   AUTHENTICATED STUDY DESK
========================================== */

function FocusDesk({
  user,
}: {
  user: User;
}) {
  const [mode, setMode] =
    useState<Mode>("Pomodoro");

  const [customMinutes, setCustomMinutes] =
    useState(30);

  const [selectedSubject, setSelectedSubject] =
    useState("");

  const [timeLeft, setTimeLeft] =
    useState(25 * 60);

  const [running, setRunning] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [soundEnabled, setSoundEnabled] =
    useState(true);

  const [fullscreen, setFullscreen] =
    useState(false);

  const [sessions, setSessions] =
    useState<StudySession[]>([]);

  const [loadingHistory, setLoadingHistory] =
    useState(true);

  const [historyError, setHistoryError] =
    useState("");

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [pendingSession, setPendingSession] =
    useState<PendingSession | null>(null);

  const [todayKey, setTodayKey] =
    useState(() => dateKey(new Date()));

  const [dailyGoal, setDailyGoal] =
    useState(60);

  const [tasks, setTasks] =
    useState<StudyTask[]>([]);

  const [taskText, setTaskText] =
    useState("");

  const startedAtRef =
    useRef<number | null>(null);

  const elapsedMsRef = useRef(0);

  const [sessionStarted, setSessionStarted] =
    useState(false);

  const [finished, setFinished] =
    useState(false);

  const readElapsedMs = useCallback(() => {
    const start = startedAtRef.current;

    return elapsedMsRef.current +
      (start === null
        ? 0
        : Math.max(0, Date.now() - start));
  }, []);

  const completionRef =
    useRef(false);

  const savingRef =
    useRef(false);

  const focusRef =
    useRef<HTMLDivElement>(null);

  const audioRef =
    useRef<AudioContext | null>(null);

  const tasksKey =
    `elevit-focus-tasks:${user.uid}:${todayKey}`;

  const settingsKey =
    `elevit-focus-settings:${user.uid}`;

  const duration =
    mode === "Custom"
      ? customMinutes
      : TIMER_MODES.find(
          (item) => item.name === mode
        )?.minutes ?? 25;

  const totalSeconds =
    duration * 60;

  const activeSubject =
    selectedSubject.trim() || "General Study";

  const elapsedSeconds = mode === "Hourglass"
    ? timeLeft
    : Math.max(0, totalSeconds - timeLeft);

  const locked =
    running ||
    saving ||
    Boolean(pendingSession) ||
    sessionStarted;

  useEffect(() => {
    if (!locked) return;

    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warn);

    return () => {
      window.removeEventListener("beforeunload", warn);
    };
  }, [locked]);

  /* ==========================================
     LOCAL SETTINGS
  ========================================== */

  useEffect(() => {
    try {
      const raw = localStorage.getItem(
        settingsKey
      );

      if (!raw) return;

      const data = JSON.parse(raw);

      if (
        Number.isFinite(data.dailyGoal) &&
        data.dailyGoal >= 15 &&
        data.dailyGoal <= 720
      ) {
        setDailyGoal(
          Math.round(data.dailyGoal)
        );
      }

      if (
        typeof data.soundEnabled === "boolean"
      ) {
        setSoundEnabled(data.soundEnabled);
      }

    } catch {
      // The timer works without local storage.
    }
  }, [settingsKey]);

  useEffect(() => {
    try {
      const raw =
        localStorage.getItem(tasksKey);

      const data = raw
        ? JSON.parse(raw)
        : [];

      if (!Array.isArray(data)) {
        setTasks([]);
        return;
      }

      const validTasks = data.filter(
        (item): item is StudyTask =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.done === "boolean"
      );

      setTasks(validTasks);

    } catch {
      setTasks([]);
    }
  }, [tasksKey]);

  useEffect(() => {
    const interval = window.setInterval(
      () => {
        setTodayKey(
          dateKey(new Date())
        );
      },
      15000
    );

    return () =>
      window.clearInterval(interval);
  }, []);

  function saveSettings(
    goal: number,
    sound: boolean
  ) {
    setDailyGoal(goal);
    setSoundEnabled(sound);

    try {
      localStorage.setItem(
        settingsKey,
        JSON.stringify({
          dailyGoal: goal,
          soundEnabled: sound,
        })
      );

    } catch {
      // Settings remain available for this visit.
    }
  }

  function updateTasks(next: StudyTask[]) {
    setTasks(next);

    try {
      localStorage.setItem(
        tasksKey,
        JSON.stringify(next)
      );

    } catch {
      setMessage(
        "Tasks could not be saved to this browser."
      );
    }
  }

  function addTask() {
    const text = taskText.trim();

    if (!text) return;

    if (tasks.length >= 50) {
      setMessage(
        "You can add up to 50 tasks per day."
      );
      return;
    }

    updateTasks([
      ...tasks,
      {
        id: crypto.randomUUID(),
        text: text.slice(0, 150),
        done: false,
      },
    ]);

    setTaskText("");
  }

  /* ==========================================
     FIREBASE STUDY HISTORY
  ========================================== */

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        setLoadingHistory(true);
        setHistoryError("");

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

        const loaded: StudySession[] = [];

        for (const item of snapshot.docs) {
          const data = item.data();

          const completedAt =
            convertFirestoreDate(
              data.completedAt
            );

          const minutes =
            data.durationMinutes;

          if (
            !completedAt ||
            typeof minutes !== "number" ||
            !Number.isFinite(minutes) ||
            minutes <= 0
          ) {
            continue;
          }

          loaded.push({
            id: item.id,

            subject:
              typeof data.subject === "string"
                ? data.subject
                : "General Study",

            mode:
              typeof data.mode === "string"
                ? data.mode
                : "Pomodoro",

            durationMinutes: minutes,
            completedAt,
          });
        }

        if (!cancelled) {
          setSessions((current) => {
            const merged =
              new Map<string, StudySession>();

            for (const session of [
              ...current,
              ...loaded,
            ]) {
              merged.set(
                session.id,
                session
              );
            }

            return [...merged.values()].sort(
              (a, b) =>
                new Date(b.completedAt).getTime() -
                new Date(a.completedAt).getTime()
            );
          });
        }

      } catch (err) {
        console.error(
          "Could not load study sessions:",
          err
        );

        if (!cancelled) {
          setHistoryError(
            "Could not load your complete study history. Refresh to try again."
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

  }, [user.uid]);

  /* ==========================================
     COMPLETION SOUND
  ========================================== */

  function prepareAudio() {
    if (!soundEnabled) return;

    try {
      if (!audioRef.current) {
        audioRef.current =
          new AudioContext();
      }

      if (
        audioRef.current.state === "suspended"
      ) {
        void audioRef.current.resume().catch(
          () => {}
        );
      }

    } catch {
      // The timer is still usable without audio.
    }
  }

  const playCompletionSound =
    useCallback(() => {
      if (!soundEnabled) return;

      const context =
        audioRef.current;

      if (!context) return;

      try {
        const start =
          context.currentTime;

        [523.25, 659.25, 783.99].forEach(
          (frequency, index) => {
            const oscillator =
              context.createOscillator();

            const gain =
              context.createGain();

            const time =
              start + index * 0.14;

            oscillator.type = "sine";

            oscillator.frequency.value =
              frequency;

            gain.gain.setValueAtTime(
              0.0001,
              time
            );

            gain.gain.exponentialRampToValueAtTime(
              0.12,
              time + 0.03
            );

            gain.gain.exponentialRampToValueAtTime(
              0.0001,
              time + 0.25
            );

            oscillator.connect(gain);

            gain.connect(
              context.destination
            );

            oscillator.start(time);

            oscillator.stop(
              time + 0.26
            );

            oscillator.onended = () => {
              oscillator.disconnect();
              gain.disconnect();
            };
          }
        );

      } catch {
        // Audio must never interrupt session saving.
      }

    }, [soundEnabled]);

  useEffect(() => {
    return () => {
      const context =
        audioRef.current;

      audioRef.current = null;

      if (
        context &&
        context.state !== "closed"
      ) {
        void context.close().catch(
          () => {}
        );
      }
    };
  }, []);

  /* ==========================================
     SAVE COMPLETED STUDY SESSION
  ========================================== */

  const saveSession = useCallback(
    async (record: PendingSession) => {
      if (savingRef.current) return;

      if (
        auth.currentUser?.uid !== user.uid
      ) {
        setError("Sign in to the original account before saving.");
        return;
      }

      savingRef.current = true;

      setSaving(true);
      setError("");

      try {
        const sessionRef = doc(
          db,
          "users",
          user.uid,
          "studySessions",
          record.id
        );

        await setDoc(sessionRef, {
          subject: record.subject,
          mode: record.mode,
          durationMinutes:
            record.durationMinutes,
          completedAt: serverTimestamp(),
        });
        // Refresh clan credit only after a successful personal save.
        if (user && process.env.NODE_ENV === "development") {
          void import("../clans/syncTimer").then(({syncTimer}) => syncTimer(user))
            .catch(() => console.warn("Open Study Clans to retry sync."));
        }

        setSessions((current) => [
          record,
          ...current.filter(
            (item) => item.id !== record.id
          ),
        ]);

        setPendingSession(null);

        setMessage(
          formatMinutes(record.durationMinutes) + " saved to your ELEVIT account."
        );

      } catch (err) {
        console.error(
          "Could not save study session:",
          err
        );

        setError(
          "Your session is complete, but it could not be saved. Retry before leaving this page."
        );

      } finally {
        savingRef.current = false;
        setSaving(false);
      }
    },

    [user.uid]
  );

  /* ==========================================
     SESSION COMPLETION
  ========================================== */

  const completeSession = useCallback(
    (seconds: number, natural: boolean) => {

      if (
        completionRef.current ||
        savingRef.current ||
        seconds < 1
      ) return;

      completionRef.current = true;

      startedAtRef.current = null;
      elapsedMsRef.current = seconds * 1000;

      setRunning(false);
      setSessionStarted(false);
      setFinished(true);

      setTimeLeft(
        mode === "Hourglass"
          ? seconds
          : Math.max(0, totalSeconds - seconds)
      );

      if (natural) {
        playCompletionSound();
      }

      if (isBreakMode(mode)) {
        setMessage(
          "Break complete. Ready for another focus session?"
        );
        return;
      }

      const record: PendingSession = {
        id: doc(
          collection(
            db,
            "users",
            user.uid,
            "studySessions"
          )
        ).id,

        subject: activeSubject,
        mode,
        durationMinutes: seconds / 60,
        completedAt: new Date().toISOString(),
      };

      setPendingSession(record);
      setMessage("");

      void saveSession(record);
    },

    [
      activeSubject,
      mode,
      totalSeconds,
      playCompletionSound,
      saveSession,
      user.uid,
    ]
  );

  useEffect(() => {
    if (!running) return;

    function tick() {
      if (startedAtRef.current === null) return;

      const seconds =
        Math.floor(readElapsedMs() / 1000);

      if (mode === "Hourglass") {
        setTimeLeft(seconds);

      } else if (seconds >= totalSeconds) {
        completeSession(totalSeconds, true);

      } else {
        setTimeLeft(totalSeconds - seconds);
      }
    }

    tick();

    const interval =
      window.setInterval(tick, 250);

    document.addEventListener(
      "visibilitychange",
      tick
    );

    return () => {
      window.clearInterval(interval);

      document.removeEventListener(
        "visibilitychange",
        tick
      );
    };

  }, [
    running,
    mode,
    totalSeconds,
    readElapsedMs,
    completeSession
  ]);

  function startTimer() {
    if (
      running ||
      saving ||
      pendingSession ||
      savingRef.current ||
      startedAtRef.current !== null
    ) return;

    prepareAudio();

    if (!sessionStarted) {
      elapsedMsRef.current = 0;

      setTimeLeft(
        mode === "Hourglass"
          ? 0
          : totalSeconds
      );
    }

    completionRef.current = false;

    startedAtRef.current = Date.now();

    setSessionStarted(true);
    setFinished(false);

    setError("");
    setMessage("");
    setRunning(true);
  }

  function pauseTimer() {
    if (startedAtRef.current === null) return;

    elapsedMsRef.current = readElapsedMs();
    startedAtRef.current = null;

    const seconds =
      Math.floor(elapsedMsRef.current / 1000);

    if (
      mode !== "Hourglass" &&
      seconds >= totalSeconds
    ) {
      completeSession(totalSeconds, true);
      return;
    }

    setTimeLeft(
      mode === "Hourglass"
        ? seconds
        : totalSeconds - seconds
    );

    setRunning(false);
  }

  function finishTimer() {
    if (
      !sessionStarted ||
      saving ||
      pendingSession ||
      isBreakMode(mode)
    ) return;

    const elapsed =
      Math.floor(readElapsedMs() / 1000);

    const seconds =
      mode === "Hourglass"
        ? elapsed
        : Math.min(totalSeconds, elapsed);

    if (seconds < 1) {
      setError(
        "Study for at least one second before saving."
      );
      return;
    }

    completeSession(
      seconds,
      mode !== "Hourglass" &&
        seconds === totalSeconds
    );
  }

  function resetTimer() {
    if (
      saving ||
      pendingSession ||
      savingRef.current
    ) return;

    if (
      sessionStarted &&
      !window.confirm(
        "Discard this unsaved session?"
      )
    ) return;

    startedAtRef.current = null;
    elapsedMsRef.current = 0;
    completionRef.current = false;

    setSessionStarted(false);
    setFinished(false);
    setRunning(false);

    setTimeLeft(
      mode === "Hourglass"
        ? 0
        : totalSeconds
    );

    setMessage("");
    setError("");
  }

  function changeMode(next: Mode) {
    if (locked) return;

    const minutes =
      next === "Custom"
        ? customMinutes
        : (
            TIMER_MODES.find(
              item => item.name === next
            )?.minutes ?? 25
          );

    startedAtRef.current = null;
    elapsedMsRef.current = 0;
    completionRef.current = false;

    setSessionStarted(false);
    setFinished(false);

    setMode(next);
    setRunning(false);
    setTimeLeft(minutes * 60);

    setMessage("");
    setError("");
  }

  function changeCustomMinutes(value: number) {
    if (
      locked ||
      !Number.isFinite(value)
    ) return;

    const minutes = Math.min(
      180,
      Math.max(1, Math.round(value))
    );

    setCustomMinutes(minutes);

    if (mode === "Custom") {
      elapsedMsRef.current = 0;
      startedAtRef.current = null;

      setFinished(false);
      setTimeLeft(minutes * 60);

      completionRef.current = false;

      setMessage("");
      setError("");
    }
  }

  /* ==========================================
     FULLSCREEN FOCUS MODE
  ========================================== */

  useEffect(() => {
    function handleFullscreen() {
      setFullscreen(
        document.fullscreenElement ===
          focusRef.current
      );
    }

    document.addEventListener(
      "fullscreenchange",
      handleFullscreen
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreen
      );
    };
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      if (
        !focusRef.current?.requestFullscreen
      ) {
        setMessage(
          "Fullscreen is unavailable in this browser."
        );

        return;
      }

      await focusRef.current.requestFullscreen();

    } catch {
      setMessage(
        "Fullscreen could not be opened."
      );
    }
  }

  /* ==========================================
     STUDY STATISTICS
  ========================================== */

  const statistics = useMemo(() => {
    const today = new Date(
      `${todayKey}T00:00:00`
    );

    const monday =
      startOfWeek(today);

    const nextMonday =
      new Date(monday);

    nextMonday.setDate(
      monday.getDate() + 7
    );

    const todaySessions =
      sessions.filter(
        (session) =>
          dateKey(
            new Date(session.completedAt)
          ) === todayKey
      );

    const todayMinutes =
      todaySessions.reduce(
        (sum, session) =>
          sum + session.durationMinutes,
        0
      );

    const weekMinutes =
      sessions.filter((session) => {
        const date =
          new Date(session.completedAt);

        return (
          date >= monday &&
          date < nextMonday
        );
      }).reduce(
        (sum, session) =>
          sum + session.durationMinutes,
        0
      );

    const totalMinutes =
      sessions.reduce(
        (sum, session) =>
          sum + session.durationMinutes,
        0
      );

    const subjects =
      new Map<string, number>();

    for (const session of sessions) {
      subjects.set(
        session.subject,
        (subjects.get(
          session.subject
        ) || 0) +
          session.durationMinutes
      );
    }

    const subjectStats =
      [...subjects.entries()].sort(
        (a, b) => b[1] - a[1]
      );

    const days = [
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun",
    ];

    const weeklyData = days.map(
      (day, index) => {
        const date =
          new Date(monday);

        date.setDate(
          monday.getDate() + index
        );

        const key = dateKey(date);

        const subjectMinutes =
          new Map<string, number>();

        for (const session of sessions) {
          if (
            dateKey(
              new Date(session.completedAt)
            ) !== key
          ) {
            continue;
          }

          subjectMinutes.set(
            session.subject,

            (
              subjectMinutes.get(
                session.subject
              ) || 0
            ) + session.durationMinutes
          );
        }

        const minutes =
          [...subjectMinutes.values()].reduce(
            (sum, value) =>
              sum + value,
            0
          );

        return {
          day,
          key,
          minutes,
          subjectMinutes:
            [...subjectMinutes.entries()],
          isToday: key === todayKey,
        };
      }
    );

    return {
      todayMinutes,
      weekMinutes,
      totalMinutes,

      todaySessions:
        todaySessions.length,

      subjectStats,
      weeklyData,
    };

  }, [sessions, todayKey]);

  const maximumWeeklyMinutes =
    Math.max(
      60,
      ...statistics.weeklyData.map(
        (day) => day.minutes
      )
    );

  const maximumSubjectMinutes =
    Math.max(
      1,
      ...statistics.subjectStats.map(
        (item) => item[1]
      )
    );

  const goalProgress =
    Math.min(
      100,
      (statistics.todayMinutes /
        dailyGoal) * 100
    );

  const completedTasks =
    tasks.filter(
      (item) => item.done
    ).length;

  const filteredSubjects =
    SUBJECTS.filter(
      (subject) =>
        subject.toLowerCase().includes(
          selectedSubject.toLowerCase().trim()
        )
    );

  /* ==========================================
     PAGE UI
  ========================================== */

  // These hooks stay mounted while other pages occupy the route slot.
  const deskPath = useDeskPath();
  const shareControl = useStudyPresence({uid:user.uid, active:running && !isBreakMode(mode)});
  if (deskPath?.replace(/\/$/,"") !== "/study-timer") {
    if (!running && !elapsedSeconds && !saving && !pendingSession) return null;
    const value = Math.max(0,Math.floor(timeLeft));
    const clock = [Math.floor(value/3600),Math.floor(value/60)%60,value%60]
      .map(n=>String(n).padStart(2,"0")).join(":");
    return <div className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)] rounded-2xl border border-pencil bg-paper px-4 pb-2 text-sm text-ink shadow-lg">
      <DeskLink href="/study-timer"
      className="inline-flex min-h-11 items-center gap-3 font-semibold focus-visible:outline-2 focus-visible:outline-terracotta">
      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{background:running?"#458455":"#b57932"}}/>
      {saving?"Saving":pendingSession?"Retry save":!running?"Paused":isBreakMode(mode)?"Break":"Studying"}
      <span className="tabular-nums">{clock}</span>
      <span aria-hidden="true">↗</span>
    </DeskLink>
      {shareControl}
    </div>;
  }

  return (
    <div className="elevit-paper min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-[1350px] px-5 pb-16 pt-[125px] sm:px-10 lg:px-16 lg:pt-[145px]">

        {/* HERO */}

        <section className="border-b border-pencil pb-10">

          <div className="flex flex-wrap items-center justify-between gap-5">

            <p className="elevit-label text-terracotta">
              The Focus Desk / ELEVIT
            </p>

            <p className="flex items-center gap-2 text-xs text-graphite">

              <CalendarDays size={16} />

              {new Date(
                `${todayKey}T00:00:00`
              ).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}

            </p>

          </div>

          <h1 className="mt-5 font-editorial text-[clamp(3rem,7vw,6rem)] font-bold leading-tight tracking-[-0.055em] text-ink">

            One thing at a time

            <span className="text-terracotta">
              .
            </span>

          </h1>

          <p className="mt-4 max-w-2xl text-base leading-8 text-graphite">
            A little progress every day goes a long way.
            Make this time yours.
          </p>

          <p className="mt-3 flex items-center gap-2 text-xs text-sage">

            <CheckCircle2 size={15} />

            Completed study sessions are saved to your
            ELEVIT account.

          </p>

        </section>

        {/* MESSAGES */}

        {error && (
          <div
            role="alert"
            className="mt-6 border-l-4 border-terracotta bg-[#F4E5DD] p-5 text-sm text-ink"
          >
            {error}

            {pendingSession && !saving && (
              <button
                type="button"
                onClick={() =>
                  void saveSession(
                    pendingSession
                  )
                }
                className={`${BUTTON} mt-4`}
              >
                Retry saving
              </button>
            )}
          </div>
        )}

        {message && (
          <div
            role="status"
            className="mt-6 flex items-start gap-3 border border-pencil bg-ivory p-4 text-sm text-ink"
          >

            <CheckCircle2
              size={19}
              className="shrink-0 text-sage"
            />

            {message}

          </div>
        )}

        {/* MAIN DESK */}

        <section className="grid gap-6 py-10 lg:grid-cols-[1.3fr_0.7fr]">

          {/* TIMER PANEL */}

          <div
            ref={focusRef}
            className={`min-w-0 border border-pencil bg-ivory p-5 sm:p-8 ${
              fullscreen
                ? "overflow-y-auto !bg-paper"
                : ""
            }`}
          >

            <div className="mx-auto max-w-[780px]">

              <div className="flex flex-wrap items-center justify-between gap-3">

                <p className={LABEL}>
                  01 / Focus session
                </p>

                <div className="flex gap-2">

                  <button
                    type="button"
                    aria-label={
                      soundEnabled
                        ? "Mute completion sound"
                        : "Enable completion sound"
                    }
                    aria-pressed={soundEnabled}
                    onClick={() =>
                      saveSettings(
                        dailyGoal,
                        !soundEnabled
                      )
                    }
                    className={`${BUTTON} !px-3`}
                  >

                    {soundEnabled
                      ? <Volume2 size={19} />
                      : <VolumeX size={19} />}

                  </button>

                  <button
                    type="button"
                    aria-label={
                      fullscreen
                        ? "Exit fullscreen"
                        : "Enter fullscreen"
                    }
                    onClick={() =>
                      void toggleFullscreen()
                    }
                    className={`${BUTTON} !px-3`}
                  >

                    {fullscreen
                      ? <Minimize size={19} />
                      : <Maximize size={19} />}

                  </button>

                </div>

              </div>

              {/* MODES */}

              <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">

                {TIMER_MODES.map((item) => {

                  const active =
                    item.name === mode;

                  return (
                    <button
                      key={item.name}
                      type="button"
                      disabled={locked}
                      aria-pressed={active}
                      onClick={() =>
                        changeMode(
                          item.name
                        )
                      }
                      className={`min-h-16 border p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta disabled:cursor-not-allowed disabled:opacity-60 ${
                        active
                          ? "border-terracotta bg-desk-alert"
                          : "border-pencil bg-paper hover:border-terracotta"
                      }`}
                    >

                      <p className={`text-sm font-semibold ${
                        active
                          ? "text-terracotta"
                          : "text-ink"
                      }`}>

                        {item.name}

                      </p>

                      <p className="mt-2 text-xs text-graphite">

                        {item.name === "Hourglass" ? "Count up" :
                          `${item.name === "Custom" ? customMinutes : item.minutes} min`}

                        <span className="hidden sm:inline">
                          {" · "}
                          {item.description}
                        </span>

                      </p>

                    </button>
                  );
                })}

              </div>

              {/* CUSTOM DURATION */}

              {mode === "Custom" && (

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border border-pencil bg-paper p-4">

                  <div>

                    <p className="text-sm font-medium">
                      Custom duration
                    </p>

                    <p className="mt-1 text-xs text-graphite">
                      1–180 minutes
                    </p>

                  </div>

                  <div className="flex items-center gap-2">

                    <button
                      type="button"
                      aria-label="Decrease duration by five minutes"
                      disabled={locked}
                      onClick={() =>
                        changeCustomMinutes(
                          customMinutes - 5
                        )
                      }
                      className={`${BUTTON} !px-3`}
                    >
                      <Minus size={17} />
                    </button>

                    <input
                      type="number"
                      min={1}
                      max={180}
                      aria-label="Custom duration in minutes"
                      value={customMinutes}
                      disabled={locked}
                      onChange={(event) => {
                        if (
                          event.target.value !== ""
                        ) {
                          changeCustomMinutes(
                            Number(
                              event.target.value
                            )
                          );
                        }
                      }}
                      className="min-h-11 w-20 border border-pencil bg-ivory px-2 text-center font-medium"
                    />

                    <button
                      type="button"
                      aria-label="Increase duration by five minutes"
                      disabled={locked}
                      onClick={() =>
                        changeCustomMinutes(
                          customMinutes + 5
                        )
                      }
                      className={`${BUTTON} !px-3`}
                    >
                      <Plus size={17} />
                    </button>

                  </div>

                </div>

              )}

              {/* TIMER */}

              <div className="py-9">



                {mode === "Hourglass" ? (

                  <div className="text-center">

                    <p className={LABEL}>
                      The Hourglass
                    </p>

                    <div
                      key={Math.floor(timeLeft / 300)}
                      className={
                        timeLeft >= 300
                          ? "hourglass-turn"
                          : ""
                      }
                    >

                      <StudyHourglass
                        elapsedSeconds={timeLeft}
                        running={running}
                      />

                    </div>

                    <p
                      role="timer"
                      className="font-technical text-4xl font-semibold tabular-nums text-ink sm:text-5xl"
                    >

                      {[
                        Math.floor(timeLeft / 3600),
                        Math.floor(timeLeft % 3600 / 60),
                        timeLeft % 60
                      ].map(
                        n => String(n).padStart(2, "0")
                      ).join(":")}

                    </p>

                    <p className="mt-3 text-sm text-graphite">

                      {saving
                        ? "Saving..."
                        : pendingSession
                          ? "Save pending"
                          : running
                            ? "Focusing"
                            : finished
                              ? "Session ended"
                              : sessionStarted
                                ? "Paused"
                                : "Ready when you are"}

                    </p>

                    <style jsx>{`
                      @media (prefers-reduced-motion: no-preference) {

                        .hourglass-turn {
                          animation: hourglassTurn
                            650ms ease-in-out;
                        }

                        @keyframes hourglassTurn {
                          from {
                            transform: rotate(180deg);
                          }

                          to {
                            transform: rotate(0deg);
                          }
                        }

                      }
                    `}</style>

                  </div>

                ) : (

                  <TimerDial
                    timeLeft={timeLeft}
                    totalSeconds={totalSeconds}
                    mode={mode}
                    running={running}
                    saving={saving}
                    finished={finished}
                  />

                )}

                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">

                  <button
                    type="button"
                    aria-label="Reset timer"
                    disabled={
                      saving ||
                      Boolean(pendingSession)
                    }
                    onClick={resetTimer}
                    className={`${BUTTON} !px-4`}
                  >
                    <RotateCcw size={19} />
                  </button>

                  <button
                    type="button"
                    onClick={
                      running
                        ? pauseTimer
                        : startTimer
                    }
                    disabled={
                      saving ||
                      Boolean(pendingSession)
                    }
                    className={PRIMARY_BUTTON}
                  >

                    {saving ? (

                      <Loader2
                        size={18}
                        className="motion-safe:animate-spin"
                      />

                    ) : running ? (

                      <Pause size={18} />

                    ) : (

                      <Play size={18} />

                    )}

                    {saving
                      ? "Saving..."
                      : running
                        ? "Pause"
                        : finished
                          ? "Start again"
                          : sessionStarted
                            ? "Resume"
                            : isBreakMode(mode)
                              ? "Start break"
                              : "Start focus"}

                  </button>

                  {sessionStarted &&
                    !isBreakMode(mode) &&
                    !saving &&
                    !pendingSession && (

                    <button
                      type="button"
                      onClick={finishTimer}
                      className={BUTTON}
                    >

                      <CheckCircle2 size={18} />

                      {mode === "Hourglass"
                        ? "Stop & Save"
                        : "Finish & Save"}

                    </button>

                  )}

                </div>

                <p className="mt-5 text-center font-editorial text-sm italic text-graphite">
                  Progress, not perfection.
                </p>

                {fullscreen && message && (
                  <p
                    role="status"
                    className="mt-4 text-center text-sm text-sage"
                  >
                    {message}
                  </p>
                )}

                {fullscreen && error && (
                  <div
                    role="alert"
                    className="mt-4 text-center text-sm text-terracotta"
                  >
                    {error}

                    {pendingSession && !saving && (
                      <button
                        type="button"
                        onClick={() =>
                          void saveSession(
                            pendingSession
                          )
                        }
                        className={`${BUTTON} mx-auto mt-3 flex`}
                      >
                        Retry saving
                      </button>
                    )}
                  </div>
                )}

              </div>

              <div className="border-t border-pencil pt-5 text-center text-xs text-graphite">

                {isBreakMode(mode)
                  ? "Breaks are not counted as study time."
                  : `Studying: ${activeSubject}`}

              </div>

            </div>

          </div>

          {/* RIGHT SIDE */}

          <div className="space-y-5">

            {shareControl}
            {/* SUBJECT SELECTOR */}

            <div className={PANEL}>

              <div className="flex items-center gap-3">

                <BookOpen
                  size={22}
                  strokeWidth={1.5}
                  className="text-terracotta"
                />

                <p className={LABEL}>
                  What are you studying?
                </p>

              </div>

              <label
                htmlFor="study-subject"
                className="mt-5 block text-sm font-medium"
              >
                Subject
              </label>

              <input
                id="study-subject"
                list="elevit-study-subjects"
                type="text"
                value={selectedSubject}
                disabled={locked}
                maxLength={60}
                placeholder="Choose or type a subject"
                onChange={(event) =>
                  setSelectedSubject(
                    event.target.value
                  )
                }
                className="mt-3 min-h-12 w-full border border-pencil bg-paper px-4 text-sm outline-none focus:border-terracotta focus-visible:outline-2 focus-visible:outline-terracotta disabled:opacity-60"
              />

              <datalist id="elevit-study-subjects">

                {filteredSubjects.map(
                  (subject) => (

                    <option
                      key={subject}
                      value={subject}
                    />

                  )
                )}

              </datalist>

              <p className="mt-3 text-xs leading-6 text-graphite">
                Choose an engineering subject or enter
                your own.
              </p>

              {locked && (
                <p className="mt-2 text-xs text-terracotta">
                  Complete or reset the current session
                  before changing its subject or duration.
                </p>
              )}

            </div>

            {/* CURRENT SESSION */}

            <div className={PANEL}>

              <p className={LABEL}>
                Current session
              </p>

              <dl className="mt-5 space-y-4">

                <div className="flex items-start justify-between gap-4">

                  <dt className="text-sm text-graphite">
                    Subject
                  </dt>

                  <dd className="max-w-[65%] break-words text-right text-sm font-medium">

                    {isBreakMode(mode)
                      ? "Rest"
                      : activeSubject}

                  </dd>

                </div>

                <div className="flex justify-between gap-4">

                  <dt className="text-sm text-graphite">
                    Mode
                  </dt>

                  <dd className="text-sm font-medium">
                    {mode}
                  </dd>

                </div>

                <div className="flex justify-between gap-4">

                  <dt className="text-sm text-graphite">
                    Elapsed time
                  </dt>

                  <dd className="text-sm font-medium tabular-nums">
                    {formatTime(
                      elapsedSeconds
                    )}
                  </dd>

                </div>

              </dl>

            </div>

            {/* DAILY GOAL */}

            <div className={PANEL}>

              <div className="flex items-center gap-3">

                <Target
                  size={21}
                  className="text-terracotta"
                />

                <p className={LABEL}>
                  Daily study goal
                </p>

              </div>

              <p className="mt-5 font-editorial text-3xl font-bold tabular-nums">

                {loadingHistory
                  ? "—"
                  : formatMinutes(statistics.todayMinutes)}

                <span className="text-base font-normal text-graphite">

                  {" / "}
                  {dailyGoal} min

                </span>

              </p>

              <div
                role="progressbar"
                aria-label="Daily study goal progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={
                  Math.round(goalProgress)
                }
                className="mt-4 h-2 overflow-hidden bg-pencil"
              >

                <div
                  className="h-full bg-sage motion-safe:transition-all"
                  style={{
                    width: `${goalProgress}%`,
                  }}
                />

              </div>

              <p className="mt-3 text-xs text-graphite">

                {loadingHistory
                  ? "Loading study history..."
                  : historyError
                    ? "Progress may be incomplete."
                    : goalProgress >= 100
                      ? "Daily goal achieved."
                      : `${Math.round(goalProgress)}% of your goal completed.`}

              </p>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-pencil pt-4">

                <label
                  htmlFor="daily-goal"
                  className="text-xs text-graphite"
                >
                  Set goal
                </label>

                <select
                  id="daily-goal"
                  value={dailyGoal}
                  onChange={(event) =>
                    saveSettings(
                      Number(
                        event.target.value
                      ),
                      soundEnabled
                    )
                  }
                  className="min-h-11 border border-pencil bg-paper px-3 text-sm"
                >

                  {[15, 30, 45, 60, 90, 120, 180, 240, 360, 480, 720].map(
                    (minutes) => (

                      <option
                        key={minutes}
                        value={minutes}
                      >
                        {formatMinutes(minutes)}
                      </option>

                    )
                  )}

                </select>

              </div>

            </div>

          </div>

        </section>

        {/* STUDY TASKS */}

        <section className="border-b border-pencil pb-12">

          <div className={PANEL}>

            <div className="flex flex-wrap items-center justify-between gap-4">

              <div>

                <p className="elevit-label text-terracotta">
                  02 / The checklist
                </p>

                <h2 className="mt-3 font-editorial text-3xl font-bold">
                  Today&apos;s study tasks.
                </h2>

              </div>

              <p className="font-technical text-xs text-graphite">

                {completedTasks} / {tasks.length} completed

              </p>

            </div>

            <form
              className="mt-6 flex flex-wrap gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                addTask();
              }}
            >

              <input
                aria-label="New study task"
                value={taskText}
                maxLength={150}
                onChange={(event) =>
                  setTaskText(
                    event.target.value
                  )
                }
                placeholder="What do you want to finish today?"
                className="min-h-12 min-w-0 flex-1 basis-[220px] border border-pencil bg-paper px-4 text-sm outline-none focus:border-terracotta focus-visible:outline-2 focus-visible:outline-terracotta"
              />

              <button
                type="submit"
                disabled={!taskText.trim()}
                className={PRIMARY_BUTTON}
              >

                <Plus size={18} />

                Add task

              </button>

            </form>

            {tasks.length === 0 ? (

              <p className="py-8 text-sm italic text-graphite">
                No tasks added for today.
              </p>

            ) : (

              <ul className="mt-5">

                {tasks.map((task) => (

                  <li
                    key={task.id}
                    className="flex min-h-14 items-center gap-3 border-b border-pencil py-2"
                  >

                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">

                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() =>
                          updateTasks(
                            tasks.map(
                              (item) =>
                                item.id === task.id
                                  ? {
                                      ...item,
                                      done: !item.done,
                                    }
                                  : item
                            )
                          )
                        }
                        className="h-5 w-5 shrink-0 accent-[#52745B]"
                      />

                      <span className={`break-words text-sm ${
                        task.done
                          ? "text-graphite line-through"
                          : "text-ink"
                      }`}>

                        {task.text}

                      </span>

                    </label>

                    <button
                      type="button"
                      aria-label={`Delete task: ${task.text}`}
                      onClick={() =>
                        updateTasks(
                          tasks.filter(
                            (item) =>
                              item.id !== task.id
                          )
                        )
                      }
                      className="inline-flex min-h-11 min-w-11 items-center justify-center text-graphite hover:text-terracotta"
                    >

                      <Trash2
                        size={17}
                        strokeWidth={1.5}
                      />

                    </button>

                  </li>

                ))}

              </ul>

            )}

            <p className="mt-5 text-xs leading-6 text-graphite">
              Your checklist and goal settings are saved
              in this browser for your account.
            </p>

          </div>

        </section>

        {/* STATISTICS */}

        <section className="py-14">

          <p className="elevit-label text-terracotta">
            03 / The study journal
          </p>

          <h2 className="mt-4 font-editorial text-4xl font-bold tracking-tight sm:text-5xl">
            Your learning in numbers.
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-graphite">
            Understand how you spend your study time
            and build a rhythm that works for you.
          </p>

          {historyError && (
            <p
              role="alert"
              className="mt-5 border-l-4 border-terracotta bg-ivory p-4 text-sm text-terracotta"
            >
              {historyError}
            </p>
          )}

          {loadingHistory ? (

            <div
              role="status"
              className="mt-8 flex items-center justify-center gap-3 border border-pencil bg-ivory py-12 text-sm text-graphite"
            >

              <Loader2
                size={22}
                className="motion-safe:animate-spin"
              />

              Loading your study history...

            </div>

          ) : (

            <>

              {/* SUMMARY */}

              <div className="mt-9 grid grid-cols-2 border-l border-t border-pencil lg:grid-cols-4">

                {[
                  {
                    label: "Today",
                    value: formatMinutes(
                      statistics.todayMinutes
                    ),
                    icon: Clock3,
                  },
                  {
                    label: "This week",
                    value: formatMinutes(
                      statistics.weekMinutes
                    ),
                    icon: CalendarDays,
                  },
                  {
                    label: "Total study",
                    value: formatMinutes(
                      statistics.totalMinutes
                    ),
                    icon: BarChart3,
                  },
                  {
                    label: "Sessions",
                    value: String(
                      sessions.length
                    ),
                    icon: CheckCircle2,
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
                        className="text-terracotta"
                      />

                      <p className={`${LABEL} mt-5`}>
                        {item.label}
                      </p>

                      <p className="mt-3 break-words font-editorial text-3xl font-bold tabular-nums sm:text-4xl">
                        {item.value}
                      </p>

                    </div>
                  );
                })}

              </div>

              {/* WEEKLY STACKED CHART */}

              <div className={`${PANEL} mt-6`}>

                <p className="elevit-label text-terracotta">
                  Weekly overview
                </p>

                <h3 className="mt-3 font-editorial text-2xl font-bold">
                  Seven days of learning.
                </h3>

                <p className="mt-2 text-xs leading-6 text-graphite">
                  Daily study time, broken down by subject.
                </p>

                <div className="mt-8 grid grid-cols-7 gap-2 sm:gap-5">

                  {statistics.weeklyData.map(
                    (day) => (

                      <div
                        key={day.key}
                        className="flex min-w-0 flex-col items-center"
                      >

                        <p className="mb-3 min-h-6 text-center text-[10px] tabular-nums text-graphite sm:text-xs">
                          {formatMinutes(day.minutes)}
                        </p>

                        <div
                          role="img"
                          aria-label={`${day.day}: ${formatMinutes(day.minutes)}. ${day.subjectMinutes.map(([subject, minutes]) => `${subject}: ${formatMinutes(minutes)}`).join(", ")}`}
                          className="flex h-40 w-full max-w-[65px] items-end bg-desk-muted sm:h-56"
                        >

                          <div
                            className="flex w-full flex-col-reverse overflow-hidden"
                            style={{
                              height: `${
                                (
                                  day.minutes /
                                  maximumWeeklyMinutes
                                ) * 100
                              }%`,
                            }}
                          >

                            {day.subjectMinutes.map(
                              ([subject, minutes]) => (

                                <div
                                  key={subject}
                                  title={`${subject}: ${formatMinutes(minutes)}`}
                                  className="w-full"
                                  style={{
                                    height: `${
                                      (
                                        minutes /
                                        day.minutes
                                      ) * 100
                                    }%`,

                                    backgroundColor:
                                      getSubjectColor(
                                        subject
                                      ),
                                  }}
                                />

                              )
                            )}

                          </div>

                        </div>

                        <p className={`mt-3 text-[10px] font-medium sm:text-xs ${
                          day.isToday
                            ? "text-terracotta"
                            : "text-graphite"
                        }`}>

                          {day.day}

                        </p>

                      </div>

                    )
                  )}

                </div>

                {statistics.subjectStats.length > 0 && (

                  <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 border-t border-pencil pt-5">

                    {statistics.subjectStats.map(
                      ([subject]) => (

                        <div
                          key={subject}
                          className="flex items-center gap-2"
                        >

                          <span
                            className="h-2.5 w-2.5 shrink-0"
                            style={{
                              backgroundColor:
                                getSubjectColor(
                                  subject
                                ),
                            }}
                          />

                          <span className="text-xs text-graphite">
                            {subject}
                          </span>

                        </div>

                      )
                    )}

                  </div>

                )}

                {statistics.weekMinutes === 0 && (

                  <p className="mt-6 text-center text-xs italic text-graphite">
                    Complete a study session to see
                    your weekly activity.
                  </p>

                )}

              </div>

              {/* SUBJECT BREAKDOWN */}

              <div className={`${PANEL} mt-6`}>

                <p className="elevit-label text-terracotta">
                  Subject breakdown
                </p>

                <h3 className="mt-3 font-editorial text-2xl font-bold">
                  Where your time goes.
                </h3>

                {statistics.subjectStats.length === 0 ? (

                  <div className="py-10 text-center">

                    <BookOpen
                      size={28}
                      strokeWidth={1.4}
                      className="mx-auto text-graphite"
                    />

                    <p className="mt-4 text-sm text-graphite">
                      Complete your first study session
                      to view subject statistics.
                    </p>

                  </div>

                ) : (

                  <div className="mt-7 space-y-6">

                    {statistics.subjectStats.map(
                      ([subject, minutes], index) => (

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
                              className="h-full"
                              style={{
                                width: `${
                                  (
                                    minutes /
                                    maximumSubjectMinutes
                                  ) * 100
                                }%`,

                                backgroundColor:
                                  getSubjectColor(
                                    subject
                                  ),
                              }}
                            />

                          </div>

                        </div>

                      )
                    )}

                  </div>

                )}

              </div>

              {/* SESSION HISTORY */}

              <div className={`${PANEL} mt-6`}>

                <p className="elevit-label text-terracotta">
                  Recent activity
                </p>

                <h3 className="mt-3 font-editorial text-2xl font-bold">
                  Your study log.
                </h3>

                <p className="mt-2 text-xs text-graphite">
                  Your ten most recent completed sessions.
                </p>

                {sessions.length === 0 ? (

                  <p className="py-8 text-sm italic text-graphite">
                    Your completed sessions will appear here.
                  </p>

                ) : (

                  <div className="mt-6 overflow-x-auto">

                    <table className="w-full min-w-[520px] border-collapse text-left text-sm">

                      <thead>

                        <tr className="border-y border-pencil font-technical text-[10px] uppercase tracking-wider text-graphite">

                          <th
                            scope="col"
                            className="px-3 py-4 font-medium"
                          >
                            Subject
                          </th>

                          <th
                            scope="col"
                            className="px-3 py-4 font-medium"
                          >
                            Mode
                          </th>

                          <th
                            scope="col"
                            className="px-3 py-4 font-medium"
                          >
                            Duration
                          </th>

                          <th
                            scope="col"
                            className="px-3 py-4 font-medium"
                          >
                            Completed
                          </th>

                        </tr>

                      </thead>

                      <tbody>

                        {sessions.slice(0, 10).map(
                          (session) => (

                            <tr
                              key={session.id}
                              className="border-b border-pencil"
                            >

                              <td className="px-3 py-4 font-medium">

                                <div className="flex items-center gap-2">

                                  <span
                                    className="h-2 w-2 shrink-0"
                                    style={{
                                      backgroundColor:
                                        getSubjectColor(
                                          session.subject
                                        ),
                                    }}
                                  />

                                  {session.subject}

                                </div>

                              </td>

                              <td className="px-3 py-4 text-graphite">
                                {session.mode}
                              </td>

                              <td className="whitespace-nowrap px-3 py-4 tabular-nums">
                                {formatMinutes(
                                  session.durationMinutes
                                )}
                              </td>

                              <td className="whitespace-nowrap px-3 py-4 text-xs text-graphite">

                                {new Date(
                                  session.completedAt
                                ).toLocaleDateString(
                                  "en-IN",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )}

                              </td>

                            </tr>

                          )
                        )}

                      </tbody>

                    </table>

                  </div>

                )}

              </div>

            </>

          )}

        </section>

        {/* CLOSING NOTE */}

        <section className="flex flex-wrap items-center justify-between gap-6 border-t border-pencil py-10">

          <div>

            <p className="elevit-label text-terracotta">
              A reminder from the desk
            </p>

            <p className="mt-4 font-editorial text-3xl font-bold italic">

              Small steps.
              <br />
              Meaningful progress.

            </p>

          </div>

          <a
            href="#"
            className="elevit-link group inline-flex min-h-11 items-center gap-2"
          >

            Back to the focus desk

            <ArrowRight
              size={18}
              className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
            />

          </a>

        </section>

      </main>

      <Footer />

    </div>
  );
}

/* ==========================================
   AUTHENTICATION GATE
========================================== */

export default function StudyTimerPage() {
  const router = useRouter();

  const [user, setUser] =
    useState<User | null>(null);

  const [checking, setChecking] =
    useState(true);

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        (currentUser) => {
          setUser(currentUser);
          setChecking(false);

          
        }
      );

    return unsubscribe;

  }, [router]);

  const authPath = useDeskPath();
  const showDesk = authPath?.replace(/\/$/,"") === "/study-timer";
  useEffect(() => {
    if (showDesk && !checking && !user) router.replace("/login");
  }, [showDesk,checking,user,router]);
  if (!showDesk && (checking || !user)) return null;

  if (checking || !user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper px-5 text-ink">

        <Timer
          size={36}
          strokeWidth={1.3}
          className="text-terracotta"
        />

        <div
          role="status"
          className="flex items-center gap-3 text-sm text-graphite"
        >

          <Loader2
            size={18}
            className="motion-safe:animate-spin"
          />

          {checking
            ? "Preparing your focus desk..."
            : "Redirecting to sign in..."}

        </div>

      </main>
    );
  }

  return (
    <FocusDesk
      key={user.uid}
      user={user}
    />
  );
}
