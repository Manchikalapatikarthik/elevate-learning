
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import {
  ArrowUpRight,
  ArrowRight,
  Mail,
  MessageSquare,
  ShieldCheck,
  BookOpen,
} from "lucide-react";

/* ==========================================
   CONTACT INFORMATION
========================================== */

const CONTACT_EMAIL =
  "elevateorbit.contribute@gmail.com";

/* ==========================================
   PAGE METADATA
========================================== */

export const metadata: Metadata = {
  title: "Contact ELEVIT",

  description:
    "Get in touch with ELEVIT for general enquiries, educational contributions, privacy requests and account support.",

  alternates: {
    canonical:
      "https://www.elevateorbit.in/contact",
  },

  openGraph: {
    title: "Let's Connect | ELEVIT",

    description:
      "Have a question, an idea or something to contribute? Get in touch with ELEVIT.",

    url: "https://www.elevateorbit.in/contact",

    siteName: "ELEVIT",

    type: "website",
  },

  twitter: {
    card: "summary",

    title: "Let's Connect | ELEVIT",

    description:
      "Questions, suggestions, contributions and educational collaboration.",
  },
};

/* ==========================================
   CONTACT OPTIONS
========================================== */

const contactOptions = [
  {
    number: "01",

    title: "General enquiries",

    description:
      "Questions, suggestions, feedback or anything you would like to discuss about ELEVIT.",

    subject: "General Enquiry - ELEVIT",

    label: "Send a general enquiry",

    icon: MessageSquare,

    color: "#3566A2",
  },

  {
    number: "02",

    title: "Privacy & account support",

    description:
      "Contact us about your personal information, privacy concerns or account-related requests.",

    subject:
      "Privacy and Account Request - ELEVIT",

    label: "Contact privacy support",

    icon: ShieldCheck,

    color: "#52745B",
  },

  {
    number: "03",

    title: "Contributions & resources",

    description:
      "Have handwritten notes, educational resources, technical articles or an idea for collaboration? We would love to hear about it.",

    subject: "Contribution - ELEVIT",

    label: "Discuss a contribution",

    icon: BookOpen,

    color: "#795F91",
  },
];

function emailLink(subject: string) {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    subject
  )}`;
}

/* ==========================================
   HANDCRAFTED LETTER ILLUSTRATION
========================================== */

function LetterIllustration() {
  return (
    <div className="mx-auto w-full max-w-[420px]">

      <svg
        viewBox="0 0 400 350"
        fill="none"
        aria-hidden="true"
        className="w-full"
      >

        {/* REAR PAPER */}

        <g transform="rotate(9 220 145)">

          <rect
            x="115"
            y="35"
            width="200"
            height="235"
            fill="#E9E2D5"
            stroke="#B9B2A4"
            strokeWidth="1.2"
          />

        </g>

        {/* HANDWRITTEN LETTER */}

        <g transform="rotate(-9 195 150)">

          <rect
            x="85"
            y="26"
            width="220"
            height="255"
            fill="#FFFDF7"
            stroke="#22241F"
            strokeWidth="1.3"
          />

          <line
            x1="111"
            y1="36"
            x2="111"
            y2="268"
            stroke="#AD493A"
            strokeOpacity="0.25"
          />

          <text
            x="128"
            y="65"
            fill="#AD493A"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="23"
          >
            Dear ELEVIT,
          </text>

          {Array.from(
            { length: 11 },
            (_, index) => (

              <line
                key={index}
                x1="124"
                y1={85 + index * 15}
                x2="286"
                y2={85 + index * 15}
                stroke="#DCD8CE"
                strokeWidth="0.9"
              />

            )
          )}

          <path
            d="M130 99 Q142 90 151 100
               T172 99 T192 98 T220 101
               T251 96"
            stroke="#6B6A61"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          <path
            d="M130 115 Q140 107 153 115
               T176 114 T205 115 T238 111"
            stroke="#6B6A61"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          <path
            d="M130 130 Q145 121 158 130
               T186 129 T215 128 T260 128"
            stroke="#6B6A61"
            strokeOpacity="0.65"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

        </g>

        {/* ENVELOPE */}

        <g
          transform="rotate(5 200 220)"
          className="motion-safe:transition-transform motion-safe:duration-500"
        >

          <rect
            x="40"
            y="155"
            width="320"
            height="165"
            fill="#E8DDC9"
            stroke="#22241F"
            strokeWidth="1.5"
          />

          {/* BOTTOM FOLD */}

          <path
            d="M40 320 L200 210 L360 320 Z"
            fill="#EFE4D0"
            stroke="#B9A98F"
            strokeWidth="1.1"
          />

          {/* TOP FOLD */}

          <path
            d="M40 155 L200 255 L360 155"
            fill="#F3E9D8"
            stroke="#22241F"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />

          {/* ELEVIT WAX SEAL */}

          <circle
            cx="200"
            cy="246"
            r="27"
            fill="#AD493A"
            stroke="#843A2E"
            strokeWidth="1.3"
          />

          <circle
            cx="200"
            cy="246"
            r="21"
            stroke="#D28A7B"
            strokeWidth="0.8"
          />

          <text
            x="200"
            y="255"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            fontSize="29"
            fill="#FFFDF7"
          >
            E.
          </text>

        </g>

        {/* SMALL ANNOTATIONS */}

        <path
          d="M336 51 Q351 61 338 79"
          stroke="#AD493A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <path
          d="M331 71 L338 79 L347 74"
          stroke="#AD493A"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <text
          x="313"
          y="42"
          fill="#AD493A"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontSize="13"
        >
          Say hello!
        </text>

      </svg>

      <p className="mt-4 text-center font-technical text-[10px] uppercase tracking-[0.18em] text-graphite">

        From your desk to ours.

      </p>

    </div>
  );
}

/* ==========================================
   CONTACT PAGE
========================================== */

export default function ContactPage() {
  return (
    <main className="elevit-paper min-h-screen">

      <Navbar />

      <div className="mx-auto max-w-[1350px] px-5 pb-12 pt-[125px] sm:px-10 lg:px-16 lg:pt-[155px]">

        {/* ==========================================
            HERO
        ========================================== */}

        <section className="grid items-center gap-10 border-b border-pencil pb-16 lg:grid-cols-[1.2fr_1fr] lg:gap-16">

          <div>

            <p className="elevit-label text-terracotta">

              A letter to the desk / ELEVIT

            </p>

            <h1 className="mt-7 font-editorial text-[clamp(3.2rem,7.5vw,7rem)] font-bold leading-[1.02] tracking-[-0.06em] text-ink">

              Let&apos;s start a

              <br />

              <span className="relative inline-block text-terracotta">

                conversation.

                <svg
                  viewBox="0 0 500 16"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="absolute -bottom-3 left-0 h-3 w-full"
                >

                  <path
                    d="M3 11 Q245 0 497 8"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                </svg>

              </span>

            </h1>

            <p className="mt-10 max-w-xl text-lg leading-8 text-graphite">

              Have a question, an idea or something
              you would like to contribute?

            </p>

            <p className="mt-4 max-w-xl text-sm leading-7 text-graphite">

              Whether you are a student, educator
              or collaborator, we would love to
              hear from you.

            </p>

            <a
              href={emailLink("Hello ELEVIT")}
              className="elevit-primary group mt-7"
            >

              <Mail
                size={18}
                aria-hidden="true"
              />

              Say hello

              <ArrowUpRight
                size={18}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
              />

            </a>

          </div>

          <LetterIllustration />

        </section>

        {/* ==========================================
            CONTACT CATEGORIES
        ========================================== */}

        <section className="py-16">

          <p className="elevit-label text-terracotta">

            01 / Get in touch

          </p>

          <h2 className="mt-5 font-editorial text-4xl font-bold tracking-tight sm:text-6xl">

            What&apos;s on your mind?

          </h2>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-graphite">

            Choose the category that best describes
            your message. We have prepared suitable
            email subject lines to make things easier.

          </p>

          <div className="mt-10 border-t border-pencil">

            {contactOptions.map((option) => {
              const Icon = option.icon;

              return (
                <article
                  key={option.number}
                  className="group grid gap-5 border-b border-pencil py-9 md:grid-cols-[55px_1fr_auto] md:items-center"
                >

                  <span className="font-technical text-sm text-graphite">

                    {option.number} /

                  </span>

                  <div
                    className="border-l-[3px] pl-5 sm:pl-7"
                    style={{
                      borderColor: option.color,
                    }}
                  >

                    <div className="flex items-center gap-3">

                      <Icon
                        size={23}
                        strokeWidth={1.5}
                        style={{
                          color: option.color,
                        }}
                        aria-hidden="true"
                      />

                      <h3 className="font-editorial text-2xl font-bold text-ink sm:text-3xl">

                        {option.title}

                      </h3>

                    </div>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-graphite">

                      {option.description}

                    </p>

                  </div>

                  <a
                    href={emailLink(option.subject)}
                    className="elevit-link group inline-flex min-h-11 w-fit items-center gap-3 text-sm md:ml-5"
                  >

                    {option.label}

                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                    />

                  </a>

                </article>
              );
            })}

          </div>

        </section>

        {/* ==========================================
            DIRECT EMAIL
        ========================================== */}

        <section className="relative border border-pencil bg-ivory p-7 sm:p-12 lg:p-14">

          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-[4px] bg-desk-accent-fill"
          />

          <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">

            <div>

              <p className="elevit-label text-terracotta">

                02 / Reach us directly

              </p>

              <h2 className="mt-5 font-editorial text-4xl font-bold leading-tight tracking-tight sm:text-5xl">

                One inbox.

                <br />

                Many possibilities.

              </h2>

              <p className="mt-6 max-w-xl text-sm leading-7 text-graphite">

                Have something that does not fit
                into a particular category? Feel free
                to write directly to ELEVIT.

              </p>

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-7 inline-flex min-h-11 max-w-full items-center gap-3 border-b border-terracotta pb-2 font-medium text-terracotta hover:text-ink"
              >

                <Mail
                  size={21}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="shrink-0"
                />

                <span className="min-w-0 break-all text-sm sm:text-lg">

                  {CONTACT_EMAIL}

                </span>

                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0"
                />

              </a>

              <p className="mt-5 text-xs leading-6 text-graphite">

                Email links open your preferred
                email application.

              </p>

            </div>

            {/* DECORATIVE POSTAGE STAMP */}

            <div
              aria-hidden="true"
              className="mx-auto hidden rotate-6 border border-dashed border-terracotta bg-paper p-3 sm:block"
            >

              <div className="flex h-40 w-32 flex-col items-center justify-center border border-terracotta/40 px-3">

                <p className="font-technical text-[9px] tracking-widest text-graphite">

                  ELEVATE ORBIT

                </p>

                <Mail
                  size={45}
                  strokeWidth={1.2}
                  className="my-5 text-terracotta"
                />

                <p className="font-editorial text-xl font-bold text-terracotta">

                  ELEVIT.

                </p>

                <p className="mt-2 text-[9px] tracking-widest text-graphite">

                  KEEP IN TOUCH

                </p>

              </div>

            </div>

          </div>

        </section>

        {/* ==========================================
            CONTRIBUTION MESSAGE
        ========================================== */}

        <section className="grid gap-9 border-b border-pencil py-16 lg:grid-cols-[1fr_1fr] lg:items-center">

          <div>

            <p className="elevit-label text-terracotta">

              03 / Learning together

            </p>

            <h2 className="mt-5 font-editorial text-4xl font-bold leading-tight tracking-tight sm:text-5xl">

              Knowledge is better

              <br />

              when shared.

            </h2>

          </div>

          <div>

            <p className="text-base leading-8 text-graphite">

              A useful set of notes, an interesting
              engineering idea or a technical article
              can make a difference to another student.

              ELEVIT welcomes educational contributions
              and meaningful collaboration.

            </p>

            <p className="mt-4 text-sm leading-7 text-graphite">

              If you would like to contribute, introduce
              yourself and tell us a little about the
              resources or ideas you wish to share.

            </p>

            <a
              href={emailLink("Contribution - ELEVIT")}
              className="elevit-primary group mt-6"
            >

              Contribute to ELEVIT

              <ArrowRight
                size={18}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />

            </a>

          </div>

        </section>

        {/* ==========================================
            PRIVACY AND ACCOUNT INFORMATION
        ========================================== */}

        <section className="grid gap-6 border-b border-pencil py-12 md:grid-cols-[1fr_auto] md:items-center">

          <div className="flex items-start gap-4">

            <ShieldCheck
              size={29}
              strokeWidth={1.4}
              aria-hidden="true"
              className="mt-1 shrink-0 text-sage"
            />

            <div>

              <h2 className="font-editorial text-2xl font-bold">

                Your privacy matters.

              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite">

                For privacy or account-related concerns,
                contact us using the privacy support
                option above. Please do not include
                passwords or other sensitive credentials
                in your email.

              </p>

            </div>

          </div>

          <Link
            href="/privacy-policy"
            className="elevit-link inline-flex min-h-11 items-center gap-2 text-sm"
          >

            Read our Privacy Policy

            <ArrowUpRight
              size={16}
              aria-hidden="true"
            />

          </Link>

        </section>

        {/* ==========================================
            EXPLORE ELEVIT
        ========================================== */}

        <section className="py-12">

          <p className="elevit-label">

            Back to learning

          </p>

          <h2 className="mt-4 font-editorial text-3xl font-bold">

            Continue exploring ELEVIT.

          </h2>

          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-2">

            {[
              { label: "Home", href: "/" },
              { label: "About", href: "/about" },
              { label: "Notes", href: "/notes" },
              { label: "Journal", href: "/blog" },
              { label: "Projects", href: "/projects" },
            ].map((item) => (

              <Link
                href={item.href}
                key={item.href}
                className="elevit-link group inline-flex min-h-11 items-center gap-2 text-sm"
              >

                {item.label}

                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                />

              </Link>

            ))}

          </div>

        </section>

        {/* ==========================================
            TEMPORARY PAGE FOOTER
        ========================================== */}

        <footer className="flex flex-wrap items-center justify-between gap-5 border-t border-pencil pt-8">

          <Link
            href="/"
            aria-label="ELEVIT home"
            className="elevit-brand text-2xl text-terracotta"
          >

            ELEVIT.

          </Link>

          <p className="text-xs text-graphite">

            Built by a student. For students.

          </p>

          <div className="flex flex-wrap gap-x-5 gap-y-2">

            <Link
              href="/privacy-policy"
              className="inline-flex min-h-11 items-center text-xs text-graphite hover:text-terracotta"
            >

              Privacy Policy

            </Link>

            <Link
              href="/terms"
              className="inline-flex min-h-11 items-center text-xs text-graphite hover:text-terracotta"
            >

              Terms &amp; Conditions

            </Link>

          </div>

        </footer>

      </div>

    </main>
  );
}
