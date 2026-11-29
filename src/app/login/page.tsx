
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  Loader2,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import {
  onAuthStateChanged,
  type User,
} from "firebase/auth";

import { auth } from "../../firebase";

import {
  signInWithGoogle,
  signOutStudent,
} from "../../lib/studentAuth";

import Footer from "../components/Footer";

/* ==========================================
   DESIGN CONSTANTS
========================================== */

const BUTTON =
  "inline-flex min-h-12 items-center justify-center gap-3 border border-pencil bg-ivory px-5 py-3 text-sm font-medium text-ink transition-colors hover:border-terracotta hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta disabled:cursor-not-allowed disabled:opacity-50";

const PRIMARY_BUTTON =
  "inline-flex min-h-12 items-center justify-center gap-3 bg-desk-accent-fill px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-desk-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta disabled:cursor-not-allowed disabled:opacity-50";

/* ==========================================
   GOOGLE LOGO
========================================== */

function GoogleLogo() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >

      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />

      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.26 5.64c4.24-3.91 6.5-9.67 6.5-17.29z"
      />

      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19z"
      />

      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.79l-7.26-5.64c-2.02 1.35-4.6 2.15-8.64 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />

    </svg>
  );
}

/* ==========================================
   STUDY NOTEBOOK ILLUSTRATION
========================================== */

function NotebookIllustration() {
  const tasks = [
    "Learn a concept",
    "Practise problems",
    "Build something",
    "Keep exploring",
  ];

  return (
    <div className="mx-auto w-full max-w-[380px] lg:mx-0">

      <svg
        viewBox="0 0 360 300"
        aria-hidden="true"
        className="w-full"
      >

        {/* NOTEBOOK COVER */}

        <g transform="rotate(-8 155 145)">

          <rect
            x="54"
            y="29"
            width="205"
            height="245"
            fill="#E3DED2"
            stroke="#22241F"
            strokeWidth="1.4"
          />

          <rect
            x="45"
            y="20"
            width="205"
            height="245"
            fill="#FFFDF7"
            stroke="#22241F"
            strokeWidth="1.4"
          />

          {/* PAPER RULES */}

          {Array.from(
            { length: 13 },
            (_, index) => (

              <line
                key={index}
                x1="61"
                y1={65 + index * 15}
                x2="238"
                y2={65 + index * 15}
                stroke="#DCD8CE"
                strokeWidth="0.8"
              />

            )
          )}

          {/* NOTEBOOK BINDING */}

          {Array.from(
            { length: 10 },
            (_, index) => (

              <path
                key={index}
                d={`M37 ${38 + index * 24}
                    Q26 ${27 + index * 24}
                    45 ${32 + index * 24}
                    H55`}
                fill="none"
                stroke="#6B6A61"
                strokeWidth="2"
                strokeLinecap="round"
              />

            )
          )}

          {/* NOTEBOOK TITLE */}

          <text
            x="75"
            y="53"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="23"
            fill="#AD493A"
          >
            Today&apos;s plan.
          </text>

          <path
            d="M75 61 Q143 55 211 61"
            stroke="#AD493A"
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
          />

          {/* CHECKLIST */}

          {tasks.map((task, index) => (

            <g key={task}>

              <rect
                x="74"
                y={87 + index * 35}
                width="13"
                height="13"
                fill="#FFFDF7"
                stroke="#6B6A61"
                strokeWidth="1.1"
              />

              {index < 2 && (

                <path
                  d={`M74 ${93 + index * 35}
                      l5 5 l11 -13`}
                  fill="none"
                  stroke="#52745B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

              )}

              <text
                x="99"
                y={98 + index * 35}
                fontFamily="Georgia, serif"
                fontSize="14"
                fill="#22241F"
              >

                {task}

              </text>

            </g>

          ))}

          <text
            x="76"
            y="245"
            fontFamily="monospace"
            fontSize="9"
            letterSpacing="1"
            fill="#6B6A61"
          >
            LEARN / BUILD / GROW
          </text>

        </g>

        {/* STICKY NOTE */}

        <g transform="rotate(10 260 230)">

          <rect
            x="201"
            y="184"
            width="140"
            height="94"
            fill="#FFE9A3"
            stroke="#C8AA65"
            strokeWidth="1"
          />

          <text
            x="271"
            y="215"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="20"
            fill="#22241F"
          >
            Small steps.
          </text>

          <text
            x="271"
            y="241"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontSize="17"
            fill="#22241F"
          >
            Big ideas.
          </text>

          <path
            d="M230 251 Q270 245 310 252"
            stroke="#AD493A"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />

        </g>

      </svg>

      <p className="mt-3 text-center font-technical text-[10px] uppercase tracking-[0.15em] text-graphite lg:text-left">
        A fresh page. A new opportunity.
      </p>

    </div>
  );
}

/* ==========================================
   STUDENT PROFILE AVATAR
========================================== */

function StudentAvatar({
  user,
}: {
  user: User;
}) {
  const [imageFailed, setImageFailed] =
    useState(false);

  const photo =
    user.photoURL?.startsWith("https://")
      ? user.photoURL
      : null;

  const initial =
    user.displayName
      ?.trim()
      .charAt(0)
      .toUpperCase() || "E";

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
          onError={() =>
            setImageFailed(true)
          }
          className="h-full w-full object-cover"
        />

      ) : (

        <span className="font-editorial text-2xl font-bold text-terracotta">

          {initial}

        </span>

      )}

    </div>
  );
}

/* ==========================================
   AUTHENTICATION ERROR MESSAGES
========================================== */

function getSignInError(
  error: unknown
): string {
  const code =
    typeof error === "object" &&
    error !== null &&
    "code" in error
      ? String(error.code)
      : "";

  switch (code) {

    case "auth/popup-closed-by-user":
      return "The Google sign-in window was closed. You can try again whenever you are ready.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Please allow popups for ELEVIT.";

    case "auth/unauthorized-domain":
      return "Google sign-in is not configured for this website address. Please contact ELEVIT support.";

    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";

    case "auth/network-request-failed":
    case "unavailable":
      return "A network error occurred. Please check your internet connection and try again.";

    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please try again later.";

    default:
      return "Google sign-in could not be completed. Please try again.";

  }
}

/* ==========================================
   STUDENT LOGIN PAGE
========================================== */

export default function LoginPage() {
  const router = useRouter();

  const [user, setUser] =
    useState<User | null>(null);

  const [checkingAuth, setCheckingAuth] =
    useState(true);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [profileSetupFailed, setProfileSetupFailed] =
    useState(false);

  const [action, setAction] =
    useState<"signin" | "signout" | null>(
      null
    );

  /* ==========================================
     EXISTING FIREBASE AUTHENTICATION
  ========================================== */

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,

        (currentUser) => {
          setUser(currentUser);
          setCheckingAuth(false);
        },

        () => {
          setCheckingAuth(false);

          setError(
            "Unable to check your sign-in status. Please try again."
          );
        }
      );

    return unsubscribe;

  }, []);

  /* ==========================================
     GOOGLE SIGN IN
  ========================================== */

  async function handleGoogleSignIn() {
    if (loading) return;

    setLoading(true);
    setAction("signin");
    setError("");
    setProfileSetupFailed(false);

    try {

      /*
       * Keep the original authentication helper.
       * It handles Google authentication, persistent
       * sign-in and Firestore profile creation.
       */

      const signedInUser =
        await signInWithGoogle();

      setUser(signedInUser);

      /*
       * Preserve the existing post-login route.
       */

      router.replace("/home");

    } catch (err: unknown) {
      console.error(
        "Google sign-in error:",
        err
      );

      /*
       * Google authentication may succeed even
       * if saving the Firestore profile fails.
       */

      if (auth.currentUser) {
        setUser(auth.currentUser);
        setProfileSetupFailed(true);

        setError(
          "Your Google account is signed in, but ELEVIT could not complete your account setup. Please sign out and try again."
        );

      } else {

        setError(
          getSignInError(err)
        );

      }

    } finally {
      setLoading(false);
      setAction(null);
    }
  }

  /* ==========================================
     SIGN OUT
  ========================================== */

  async function handleSignOut() {
    if (loading) return;

    setLoading(true);
    setAction("signout");
    setError("");

    try {

      await signOutStudent();

      setUser(null);
      setProfileSetupFailed(false);

    } catch (err) {
      console.error(
        "Sign out error:",
        err
      );

      setError(
        "Could not sign out. Please try again."
      );

    } finally {
      setLoading(false);
      setAction(null);
    }
  }

  /* ==========================================
     AUTHENTICATION LOADING
  ========================================== */

  if (checkingAuth) {
    return (
      <main className="elevit-paper flex min-h-screen flex-col items-center justify-center gap-5 px-5">

        <span className="font-brand text-4xl font-extrabold tracking-tight text-terracotta">
          ELEVIT.
        </span>

        <div
          role="status"
          className="flex items-center gap-3 text-sm text-graphite"
        >

          <Loader2
            size={20}
            className="motion-safe:animate-spin text-terracotta"
          />

          Preparing your study desk...

        </div>

      </main>
    );
  }

  /* ==========================================
     PAGE UI
  ========================================== */

  return (
    <div className="elevit-paper min-h-screen">

      {/* MINIMAL HEADER */}

      <header className="mx-auto flex max-w-[1350px] flex-wrap items-center justify-between gap-4 px-5 py-7 sm:px-10 lg:px-16">

        <Link
          href="/"
          aria-label="ELEVIT home"
          className="elevit-brand inline-flex min-h-11 items-center text-3xl font-extrabold text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
        >

          ELEVIT.

        </Link>

        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2 text-sm text-graphite transition-colors hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
        >

          <ArrowLeft
            size={17}
            aria-hidden="true"
            className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
          />

          Back to ELEVIT

        </Link>

      </header>

      <main className="mx-auto max-w-[1350px] px-5 pb-14 sm:px-10 lg:px-16">

        <div className="grid min-h-[70vh] items-center gap-12 border-y border-pencil py-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20 lg:py-16">

          {/* ==========================================
              LEFT SIDE — ELEVIT IDENTITY
          ========================================== */}

          <section className="min-w-0">

            <p className="elevit-label text-terracotta">
              Your learning journey / ELEVIT
            </p>

            <h1 className="mt-6 font-editorial text-[clamp(2.8rem,6vw,6rem)] font-bold leading-[1.03] tracking-[-0.055em] text-ink">

              A little better.

              <br />

              <span className="relative inline-block text-terracotta">

                Every day.

                <svg
                  viewBox="0 0 400 15"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute -bottom-3 left-0 h-3 w-full"
                >

                  <path
                    d="M3 10 Q195 0 397 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />

                </svg>

              </span>

            </h1>

            <p className="mt-9 max-w-lg text-base leading-8 text-graphite sm:text-lg">

              A space to learn at your own pace,
              build your knowledge and keep track
              of your progress.

            </p>

            <div className="mt-7 hidden lg:block">

              <NotebookIllustration />

            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-t border-pencil pt-5 text-xs text-graphite">

              <span className="inline-flex items-center gap-2">

                <BookOpen
                  size={17}
                  className="text-[var(--elevit-notes)]"
                  aria-hidden="true"
                />

                Free study resources

              </span>

              <span className="inline-flex items-center gap-2">

                <Clock3
                  size={17}
                  className="text-sage"
                  aria-hidden="true"
                />

                Personal study tracking

              </span>

            </div>

          </section>

          {/* ==========================================
              RIGHT SIDE — STUDENT ACCOUNT
          ========================================== */}

          <section
            aria-labelledby="account-heading"
            className="relative min-w-0 border border-pencil bg-ivory p-6 sm:p-10"
          >

            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[4px] bg-desk-accent-fill"
            />

            <div className="flex items-center justify-between gap-3">

              <BookOpen
                size={30}
                strokeWidth={1.3}
                className="text-terracotta"
                aria-hidden="true"
              />

              <p className="font-technical text-[10px] uppercase tracking-[0.15em] text-graphite">

                The student desk

              </p>

            </div>

            {/* SIGNED-IN ACCOUNT */}

            {user ? (

              <>

                <p className="elevit-label mt-8 text-sage">

                  Your account

                </p>

                <h2
                  id="account-heading"
                  className="mt-4 font-editorial text-4xl font-bold leading-tight tracking-tight"
                >

                  Welcome back.

                </h2>

                <div className="mt-7 flex min-w-0 items-center gap-4 border-y border-pencil py-6">

                  <StudentAvatar
                    key={user.photoURL || user.uid}
                    user={user}
                  />

                  <div className="min-w-0">

                    <p className="break-words font-medium text-ink">

                      {user.displayName ||
                        "ELEVIT Student"}

                    </p>

                    <p className="mt-2 break-all text-xs leading-5 text-graphite">

                      {user.email}

                    </p>

                  </div>

                </div>

                <p className="mt-5 flex items-center gap-2 text-sm text-sage">

                  <CheckCircle2
                    size={18}
                    aria-hidden="true"
                  />

                  Google account connected

                </p>

                <div className="mt-7 grid gap-3">

                  {!profileSetupFailed && !loading && (

                    <Link
                      href="/dashboard"
                      className={PRIMARY_BUTTON}
                    >

                      Open my study desk

                      <ArrowRight
                        size={18}
                        aria-hidden="true"
                      />

                    </Link>

                  )}

                  {!profileSetupFailed && !loading && (

                    <Link
                      href="/home"
                      className={BUTTON}
                    >

                      Continue learning

                      <ArrowUpRight
                        size={17}
                        aria-hidden="true"
                      />

                    </Link>

                  )}

                  <button
                    type="button"
                    onClick={() =>
                      void handleSignOut()
                    }
                    disabled={loading}
                    className={BUTTON}
                  >

                    {loading &&
                    action === "signout" ? (

                      <Loader2
                        size={18}
                        className="motion-safe:animate-spin"
                      />

                    ) : (

                      <LogOut
                        size={18}
                        aria-hidden="true"
                      />

                    )}

                    {loading &&
                    action === "signout"
                      ? "Signing out..."
                      : "Sign out"}

                  </button>

                </div>

              </>

            ) : (

              /* GOOGLE SIGN-IN PANEL */

              <>

                <p className="elevit-label mt-8 text-terracotta">

                  Make yourself at home

                </p>

                <h2
                  id="account-heading"
                  className="mt-4 font-editorial text-4xl font-bold leading-tight tracking-tight sm:text-5xl"
                >

                  Your study space awaits.

                </h2>

                <p className="mt-5 text-sm leading-7 text-graphite">

                  Sign in to your existing account
                  or create a new ELEVIT account
                  using Google.

                </p>

                <button
                  type="button"
                  onClick={() =>
                    void handleGoogleSignIn()
                  }
                  disabled={loading}
                  className="mt-8 flex min-h-14 w-full items-center justify-center gap-3 border border-desk-rule bg-ivory px-5 py-4 text-sm font-medium text-ink transition-colors hover:border-terracotta hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta disabled:cursor-not-allowed disabled:opacity-60"
                >

                  {loading ? (

                    <Loader2
                      size={21}
                      className="motion-safe:animate-spin"
                    />

                  ) : (

                    <GoogleLogo />

                  )}

                  {loading
                    ? "Signing in..."
                    : "Continue with Google"}

                </button>

                <p className="mt-4 text-center text-xs leading-6 text-graphite">

                  New here? Your ELEVIT profile is
                  created automatically when you
                  sign in for the first time.

                </p>

              </>

            )}

            {/* AUTHENTICATION ERRORS */}

            {error && (

              <div
                role="alert"
                className="mt-6 border-l-[3px] border-terracotta bg-desk-alert p-4"
              >

                <p className="text-sm leading-7 text-ink">

                  {error}

                </p>

                <Link
                  href="/contact"
                  className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs font-medium text-terracotta underline underline-offset-4"
                >

                  Need help?

                  <ArrowUpRight
                    size={14}
                    aria-hidden="true"
                  />

                </Link>

              </div>

            )}

            {/* ACCOUNT INFORMATION */}

            <div className="mt-8 border-t border-pencil pt-6">

              <div className="flex items-start gap-3">

                <ShieldCheck
                  size={22}
                  strokeWidth={1.4}
                  className="mt-1 shrink-0 text-sage"
                  aria-hidden="true"
                />

                <div>

                  <p className="text-sm font-medium">

                    Your personal learning space.

                  </p>

                  <p className="mt-2 text-xs leading-6 text-graphite">

                    Your ELEVIT account is connected
                    to your Google account. Completed
                    study sessions are saved to your
                    account so you can access your
                    learning history.

                  </p>

                </div>

              </div>

            </div>

            {/* PRIVACY AND TERMS */}

            <div className="mt-6 border-t border-pencil pt-4">

              <p className="text-xs leading-6 text-graphite">

                Learn how your account information
                is handled in our Privacy Policy
                and Terms &amp; Conditions.

              </p>

              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1">

                <Link
                  href="/privacy-policy"
                  className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-terracotta hover:underline"
                >

                  Privacy Policy

                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                  />

                </Link>

                <Link
                  href="/terms"
                  className="inline-flex min-h-11 items-center gap-1 text-xs font-medium text-terracotta hover:underline"
                >

                  Terms &amp; Conditions

                  <ArrowUpRight
                    size={13}
                    aria-hidden="true"
                  />

                </Link>

              </div>

            </div>

          </section>

        </div>

        {/* CLOSING MESSAGE */}

        <div className="flex flex-wrap items-center justify-between gap-5 py-8">

          <p className="font-editorial text-xl italic text-graphite">

            Everyone starts somewhere.

          </p>

          <Link
            href="/notes"
            className="elevit-link group inline-flex min-h-11 items-center gap-2 text-sm"
          >

            Explore notes

            <ArrowRight
              size={17}
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
            />

          </Link>

        </div>

      </main>

      <Footer />

    </div>
  );
}
