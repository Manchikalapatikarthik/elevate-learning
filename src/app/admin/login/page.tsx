
"use client";

import {
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { auth } from "../../../firebase";

/* ==========================================
   STUDY DESK ILLUSTRATION
========================================== */

function DeskIllustration() {
  return (
    <svg
      viewBox="0 0 420 300"
      fill="none"
      aria-hidden="true"
      className="w-full max-w-[420px]"
    >

      {/* BACKGROUND NOTEBOOK */}

      <rect
        x="65"
        y="40"
        width="235"
        height="205"
        rx="2"
        fill="#E6DFCF"
        stroke="#22241F"
        strokeWidth="1.5"
        transform="rotate(-7 182 142)"
      />

      {/* FRONT NOTEBOOK */}

      <rect
        x="78"
        y="29"
        width="235"
        height="210"
        rx="2"
        fill="#FFFDF7"
        stroke="#22241F"
        strokeWidth="1.5"
      />

      {/* NOTEBOOK RULES */}

      {Array.from(
        { length: 11 },
        (_, index) => (

          <line
            key={index}
            x1="91"
            y1={50 + index * 17}
            x2="298"
            y2={50 + index * 17}
            stroke="#DCD8CE"
            strokeWidth="1"
          />

        )
      )}

      <line
        x1="118"
        y1="29"
        x2="118"
        y2="239"
        stroke="#AD493A"
        strokeWidth="1.2"
        opacity="0.55"
      />

      {/* NOTEBOOK RINGS */}

      {Array.from(
        { length: 7 },
        (_, index) => (

          <g key={index}>

            <circle
              cx="88"
              cy={47 + index * 28}
              r="3"
              fill="#22241F"
            />

            <path
              d={`M88 ${47 + index * 28}
                 C59 ${35 + index * 28},
                  59 ${59 + index * 28},
                  88 ${52 + index * 28}`}
              stroke="#22241F"
              strokeWidth="1.8"
              strokeLinecap="round"
            />

          </g>

        )
      )}

      {/* HANDWRITTEN-STYLE CONTENT */}

      <text
        x="137"
        y="77"
        fill="#22241F"
        fontFamily="Georgia, serif"
        fontSize="24"
        fontStyle="italic"
      >
        Ideas.
      </text>

      <path
        d="M134 84 Q182 90 231 82"
        stroke="#FFE066"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.85"
      />

      <text
        x="137"
        y="120"
        fill="#22241F"
        fontFamily="Georgia, serif"
        fontSize="18"
        fontStyle="italic"
      >
        Learn something.
      </text>

      <text
        x="137"
        y="154"
        fill="#22241F"
        fontFamily="Georgia, serif"
        fontSize="18"
        fontStyle="italic"
      >
        Build something.
      </text>

      <text
        x="137"
        y="188"
        fill="#22241F"
        fontFamily="Georgia, serif"
        fontSize="18"
        fontStyle="italic"
      >
        Share something.
      </text>

      {/* SMALL STICKY NOTE */}

      <g transform="rotate(8 304 204)">

        <rect
          x="262"
          y="177"
          width="92"
          height="66"
          fill="#FFE9A3"
          stroke="#C8AA65"
        />

        <text
          x="277"
          y="201"
          fill="#22241F"
          fontFamily="Georgia, serif"
          fontSize="12"
          fontStyle="italic"
        >
          Stay curious.
        </text>

        <path
          d="M278 209 Q307 215 339 209"
          stroke="#AD493A"
          strokeWidth="1.5"
        />

      </g>

      {/* PENCIL */}

      <g transform="rotate(19 358 115)">

        <rect
          x="350"
          y="43"
          width="15"
          height="142"
          fill="#AD493A"
          stroke="#22241F"
          strokeWidth="1.2"
        />

        <path
          d="M350 185 L357.5 207 L365 185 Z"
          fill="#D6B282"
          stroke="#22241F"
          strokeWidth="1.2"
        />

        <path
          d="M354.5 198 L357.5 207 L361 198 Z"
          fill="#22241F"
        />

        <rect
          x="350"
          y="31"
          width="15"
          height="12"
          rx="2"
          fill="#E5A49B"
          stroke="#22241F"
          strokeWidth="1.2"
        />

        <line
          x1="355"
          y1="45"
          x2="355"
          y2="182"
          stroke="#E5A49B"
        />

      </g>

    </svg>
  );
}

/* ==========================================
   ADMIN LOGIN PAGE
========================================== */

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  /* ==========================================
     FIREBASE ADMIN AUTHENTICATION
  ========================================== */

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    let firebaseSignedIn = false;

    try {

      /* SIGN INTO FIREBASE */

      const credential =
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

      firebaseSignedIn = true;

      /* OBTAIN FIREBASE ID TOKEN */

      const idToken =
        await credential.user.getIdToken();

      /* CREATE VERIFIED ADMIN SESSION */

      const response = await fetch(
        "/api/admin/session",
        {
          method: "POST",

          credentials: "include",

          headers: {
            Authorization: `Bearer ${idToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          "Unable to create admin session."
        );
      }

      setPassword("");

      router.replace("/admin");
      router.refresh();

    } catch (error) {
      console.error(
        "Admin login error:",
        error
      );

      /* CLEAR INCOMPLETE SIGN-IN */

      if (firebaseSignedIn) {
        try {
          await signOut(auth);
        } catch (cleanupError) {
          console.error(
            "Firebase sign-out error:",
            cleanupError
          );
        }
      }

      setError(
        "Unable to sign in. Check your credentials and administrator access, then try again."
      );

    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "min-h-12 w-full border border-pencil bg-paper py-3 pl-11 pr-4 text-sm text-ink placeholder:text-[#8B897F] focus:outline-2 focus:outline-offset-2 focus:outline-[#AD493A] disabled:opacity-60";

  return (
    <main className="elevit-paper flex min-h-screen flex-col">

      {/* ==========================================
          BRAND HEADER
      ========================================== */}

      <header className="border-b border-pencil">

        <div className="mx-auto flex max-w-[1350px] items-center justify-between gap-4 px-5 py-5 sm:px-10">

          <Link
            href="/"
            className="elevit-brand text-3xl text-terracotta"
          >
            ELEVIT.
          </Link>

          <div className="flex items-center gap-2 text-graphite">

            <Lock
              size={15}
              aria-hidden="true"
            />

            <span className="font-technical text-[10px] uppercase tracking-widest sm:text-xs">

              Private access

            </span>

          </div>

        </div>

      </header>

      {/* ==========================================
          MAIN LOGIN LAYOUT
      ========================================== */}

      <div className="mx-auto grid w-full max-w-[1200px] flex-1 items-center gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[1fr_440px] lg:gap-20 lg:py-20">

        {/* LEFT — ELEVIT IDENTITY */}

        <section className="hidden lg:block">

          <p className="elevit-label text-terracotta">

            Behind the Study Desk

          </p>

          <h1 className="mt-6 max-w-[550px] font-editorial text-[clamp(3rem,5vw,4.8rem)] font-bold leading-[1.08] tracking-[-0.05em] text-ink">

            Good things begin with an idea

            <span className="text-terracotta">
              .
            </span>

          </h1>

          <div className="mt-5">

            <DeskIllustration />

          </div>

          <p className="max-w-sm text-sm leading-7 text-graphite">

            Your private space to write, create,
            organise and manage everything that
            goes into building ELEVIT.

          </p>

        </section>

        {/* RIGHT — LOGIN FORM */}

        <section
          aria-labelledby="admin-login-heading"
          className="mx-auto w-full max-w-[460px] border border-pencil bg-ivory p-6 sm:p-10"
        >

          {/* SECURITY ICON */}

          <div className="flex h-14 w-14 items-center justify-center border border-pencil bg-paper">

            <ShieldCheck
              size={29}
              strokeWidth={1.4}
              className="text-terracotta"
              aria-hidden="true"
            />

          </div>

          <p className="mt-6 elevit-label text-terracotta">

            Administration

          </p>

          <h2
            id="admin-login-heading"
            className="mt-3 font-editorial text-4xl font-bold leading-tight tracking-tight text-ink"
          >

            Welcome back

            <span className="text-terracotta">
              .
            </span>

          </h2>

          <p className="mt-4 text-sm leading-7 text-graphite">

            Sign in to your administrator account
            to access the ELEVIT workspace.

          </p>

          {/* LOGIN FORM */}

          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-6"
          >

            {/* EMAIL ADDRESS */}

            <div>

              <label
                htmlFor="admin-email"
                className="mb-2 block text-sm font-medium text-ink"
              >

                Email address

              </label>

              <div className="relative">

                <Mail
                  size={18}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-graphite"
                  aria-hidden="true"
                />

                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  placeholder="Enter your admin email"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  disabled={loading}
                  required
                  className={fieldClass}
                />

              </div>

            </div>

            {/* PASSWORD */}

            <div>

              <label
                htmlFor="admin-password"
                className="mb-2 block text-sm font-medium text-ink"
              >

                Password

              </label>

              <div className="relative">

                <Lock
                  size={18}
                  strokeWidth={1.5}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-graphite"
                  aria-hidden="true"
                />

                <input
                  id="admin-password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={loading}
                  required
                  className={`${fieldClass} !pr-12`}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((current) => !current)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  disabled={loading}
                  className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-graphite hover:text-terracotta"
                >

                  {showPassword ? (

                    <EyeOff
                      size={19}
                      strokeWidth={1.5}
                    />

                  ) : (

                    <Eye
                      size={19}
                      strokeWidth={1.5}
                    />

                  )}

                </button>

              </div>

            </div>

            {/* LOGIN ERROR */}

            {error && (

              <div
                role="alert"
                className="border-l-[3px] border-terracotta bg-[#AD493A]/[0.06] p-4 text-sm leading-6 text-[#92372B]"
              >

                {error}

              </div>

            )}

            {/* SUBMIT BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="group flex min-h-12 w-full items-center justify-center gap-3 bg-terracotta px-5 py-3 font-medium text-white transition-colors hover:bg-[#923A2E] disabled:cursor-not-allowed disabled:opacity-60"
            >

              {loading
                ? "Signing in..."
                : "Sign in"}

              {!loading && (

                <ArrowRight
                  size={19}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                />

              )}

            </button>

          </form>

          {/* ADMIN ACCESS NOTE */}

          <div className="mt-7 border-t border-pencil pt-5">

            <p className="flex items-start gap-2 text-xs leading-6 text-graphite">

              <ShieldCheck
                size={16}
                className="mt-1 shrink-0 text-sage"
                aria-hidden="true"
              />

              Access is restricted to authorised administrators.

            </p>

          </div>

        </section>

      </div>

      {/* ==========================================
          LOGIN FOOTER
      ========================================== */}

      <footer className="border-t border-pencil">

        <div className="mx-auto flex max-w-[1350px] flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-10">

          <p className="text-xs text-graphite">

            ELEVIT · By Elevate Orbit

          </p>

          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta"
          >

            <ArrowLeft
              size={16}
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
            />

            Back to website

          </Link>

        </div>

      </footer>

    </main>
  );
}
