import ProjectHub from "./components/ProjectHub";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  ArrowUpRight,
  ArrowRight,
  Cpu,
  CircuitBoard,
  FlaskConical,
  BookOpen,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Projects | ELEVIT",
  description:
    "Explore engineering projects, practical experiments and technical learning through the ELEVIT Build Log.",

  alternates: {
    canonical: "https://www.elevateorbit.in/projects",
  },

  openGraph: {
    title: "The Build Log | ELEVIT",
    description:
      "From classroom concepts to working engineering prototypes.",
    url: "https://www.elevateorbit.in/projects",
    siteName: "ELEVIT",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "The Build Log | ELEVIT",
    description:
      "Engineering experiments, projects and practical learning.",
  },
};

const domains = [
  {
    number: "01",
    title: "Embedded Systems",
    description:
      "Exploring microcontrollers, sensors and the interaction between hardware and software.",
    icon: Cpu,
    color: "#3566A2",
  },
  {
    number: "02",
    title: "Electronics & IoT",
    description:
      "Connecting physical circuits with digital systems to solve practical problems.",
    icon: CircuitBoard,
    color: "#52745B",
  },
  {
    number: "03",
    title: "Research & Innovation",
    description:
      "Investigating engineering ideas through experimentation, analysis and iterative design.",
    icon: FlaskConical,
    color: "#795F91",
  },
];

/* ==========================================
   ENGINEERING NOTEBOOK ILLUSTRATION
========================================== */

function NotebookIllustration() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto w-full max-w-[350px]"
    >
      <svg
        viewBox="0 0 380 340"
        fill="none"
        className="w-full"
      >
        <rect
          x="50"
          y="33"
          width="270"
          height="275"
          fill="#E8E2D5"
          stroke="#22241F"
          strokeWidth="1.3"
          transform="rotate(-6 185 170)"
        />

        <rect
          x="47"
          y="24"
          width="270"
          height="275"
          fill="#FFFDF7"
          stroke="#22241F"
          strokeWidth="1.5"
        />

        {Array.from({ length: 18 }, (_, i) => (
          <line
            key={`vertical-${i}`}
            x1={55 + i * 14}
            y1="31"
            x2={55 + i * 14}
            y2="292"
            stroke="#DCD8CE"
            strokeWidth="0.65"
          />
        ))}

        {Array.from({ length: 19 }, (_, i) => (
          <line
            key={`horizontal-${i}`}
            x1="48"
            y1={38 + i * 14}
            x2="316"
            y2={38 + i * 14}
            stroke="#DCD8CE"
            strokeWidth="0.65"
          />
        ))}

        <text
          x="68"
          y="65"
          fill="#22241F"
          fontFamily="Georgia, serif"
          fontSize="19"
          fontStyle="italic"
        >
          Experiment No. 01
        </text>

        <path
          d="M66 74 Q150 79 232 72"
          stroke="#AD493A"
          strokeWidth="2"
        />

        {/* Circuit diagram */}

        <path
          d="M99 126 H140
             L145 119 L155 133
             L165 119 L175 133
             L185 119 L195 126
             H255 V154
             M255 194 V222 H99 V183
             M99 126 V151"
          stroke="#22241F"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <circle
          cx="99"
          cy="167"
          r="16"
          stroke="#22241F"
          strokeWidth="2"
          fill="#FFFDF7"
        />

        <path
          d="M94 162 H104 M99 157 V167"
          stroke="#22241F"
          strokeWidth="1.5"
        />

        <line
          x1="94"
          y1="174"
          x2="104"
          y2="174"
          stroke="#22241F"
          strokeWidth="1.5"
        />

        <circle
          cx="255"
          cy="174"
          r="20"
          fill="#FFFDF7"
          stroke="#22241F"
          strokeWidth="1.8"
        />

        <path
          d="M255 154 V164
             M246 164 H264 L255 180 Z
             M245 180 H265
             M255 180 V194"
          stroke="#AD493A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        <path
          d="M269 166 L281 156
             M275 156 H281 V162
             M273 176 L285 166
             M279 166 H285 V172"
          stroke="#AD493A"
          strokeWidth="1.2"
        />

        <text
          x="157"
          y="108"
          fill="#22241F"
          fontFamily="Georgia, serif"
          fontSize="15"
          fontStyle="italic"
        >
          R
        </text>

        <text
          x="68"
          y="171"
          fill="#22241F"
          fontFamily="Georgia, serif"
          fontSize="15"
          fontStyle="italic"
        >
          V
        </text>

        <text
          x="215"
          y="150"
          fill="#AD493A"
          fontFamily="Georgia, serif"
          fontSize="13"
          fontStyle="italic"
        >
          LED
        </text>

        <text
          x="72"
          y="264"
          fill="#6B6A61"
          fontFamily="monospace"
          fontSize="11"
        >
          Observe. Test. Improve.
        </text>

        {/* Sticky note */}

        <g transform="rotate(8 279 257)">
          <rect
            x="235"
            y="238"
            width="110"
            height="70"
            fill="#FFE9A3"
            stroke="#C8AA65"
          />

          <text
            x="249"
            y="265"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="15"
            fill="#22241F"
          >
            Make it work.
          </text>

          <text
            x="249"
            y="284"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="12"
            fill="#22241F"
          >
            Then make it better.
          </text>
        </g>
      </svg>
    </div>
  );
}

/* ==========================================
   PROJECTS PAGE
========================================== */

export default function ProjectsPage() {
  return (
    <div className="elevit-paper min-h-screen">

      <Navbar />

      <main className="mx-auto max-w-[1350px] px-5 pb-12 pt-[125px] sm:px-10 lg:px-16 lg:pt-[155px]">

        {/* HERO */}

        <section className="border-b border-pencil pb-14">

          <div className="grid items-center gap-12 lg:grid-cols-[1fr_380px]">

            <div>
              <p className="elevit-label text-terracotta">
                The Build Log / ELEVIT
              </p>

              <h1 className="mt-7 font-editorial text-[clamp(3rem,8vw,7rem)] font-bold leading-[0.98] tracking-[-0.06em] text-ink">

                Things we
                <br />

                <span className="relative inline-block">

                  build.

                  <svg
                    viewBox="0 0 300 18"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute -bottom-3 left-0 h-3 w-full text-terracotta"
                  >
                    <path
                      d="M3 11 Q145 1 297 8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>

                </span>

              </h1>

              <p className="mt-9 max-w-xl text-base leading-8 text-graphite sm:text-lg">
                Engineering is not just about understanding
                how things work. It is also about building
                them, making mistakes and learning along
                the way.
              </p>

              <p className="mt-4 max-w-xl text-sm leading-7 text-graphite">
                A space for practical experiments,
                technical explorations and ideas that
                move beyond the classroom.
              </p>

            </div>

            <NotebookIllustration />

          </div>

        </section>
<ProjectHub />
        {/* AREAS OF EXPLORATION */}

        <section className="py-16">

          <p className="elevit-label text-terracotta">
            Areas of exploration
          </p>

          <h2 className="mt-4 font-editorial text-4xl font-bold tracking-tight sm:text-5xl">
            Beyond the textbook.
          </h2>

          <div className="mt-9 border-t border-pencil">

            {domains.map((domain) => {
              const Icon = domain.icon;

              return (
                <article
                  key={domain.number}
                  className="group grid gap-5 border-b border-pencil py-8 sm:grid-cols-[65px_1fr_60px] sm:items-center"
                >

                  <span className="font-technical text-sm text-graphite">
                    {domain.number} /
                  </span>

                  <div
                    className="border-l-[3px] pl-5"
                    style={{
                      borderColor: domain.color,
                    }}
                  >

                    <h3 className="font-editorial text-2xl font-bold sm:text-3xl">
                      {domain.title}
                    </h3>

                    <p className="mt-3 max-w-2xl text-sm leading-7 text-graphite">
                      {domain.description}
                    </p>

                  </div>

                  <Icon
                    size={32}
                    strokeWidth={1.3}
                    style={{
                      color: domain.color,
                    }}
                    aria-hidden="true"
                    className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"
                  />

                </article>
              );
            })}

          </div>

        </section>

        {/* ENGINEERING PHILOSOPHY */}

        <section className="border-y border-pencil py-14">

          <div className="grid gap-8 lg:grid-cols-2 lg:items-center">

            <div>

              <p className="elevit-label text-terracotta">
                A thought from the desk
              </p>

              <blockquote className="mt-5 font-editorial text-4xl font-bold leading-tight tracking-tight sm:text-5xl">

                Build.
                <br />
                Break.
                <br />
                Learn.
                <br />

                <span className="text-terracotta">
                  Repeat.
                </span>

              </blockquote>

            </div>

            <div>

              <p className="text-base leading-8 text-graphite">
                A failed experiment can teach as much
                as a successful one. The purpose of this
                space is to encourage practical learning,
                curiosity and honest engineering
                documentation.
              </p>

              <Link
                href="/blog"
                className="elevit-link group mt-6"
              >

                <BookOpen size={19} aria-hidden="true" />

                Explore the Technical Journal

                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                />

              </Link>

            </div>

          </div>

        </section>

        {/* EXPLORE MORE */}

        <section className="py-14">

          <p className="elevit-label">
            Keep learning
          </p>

          <h2 className="mt-4 font-editorial text-3xl font-bold">
            Every project starts with a concept.
          </h2>

          <Link
            href="/notes"
            className="elevit-primary group mt-6"
          >

            Explore handwritten notes

            <ArrowRight
              size={18}
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
            />

          </Link>

        </section>

      </main>

      {/* UNIVERSAL FOOTER */}

      <Footer />

    </div>
  );
}
