
import type { Metadata } from "next";
import Link from "next/link";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Lightbulb,
  Users,
  PenLine,
  Cpu,
  Clock3,
  Sparkles,
  GraduationCap,
  FlaskConical,
  Video,
  Target,
  Layers3,
  Code2,
  Quote,
} from "lucide-react";

/* ==========================================
   PAGE METADATA
========================================== */

export const metadata: Metadata = {
  title: "About ELEVIT",

  description:
    "Discover the story behind ELEVIT, an independent student-driven learning and innovation platform founded by Manchikalapati Karthik.",

  alternates: {
    canonical: "https://www.elevateorbit.in/about",
  },

  openGraph: {
    title: "Our Story | ELEVIT",
    description:
      "Built from curiosity. Designed for possibility. Discover the vision behind ELEVIT.",
    url: "https://www.elevateorbit.in/about",
    siteName: "ELEVIT",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "Our Story | ELEVIT",
    description:
      "An independent student-led initiative reimagining the way we learn, build and grow.",
  },
};

/* ==========================================
   CORE PHILOSOPHY
========================================== */

const philosophy = [
  {
    number: "01",
    title: "Learn.",
    subtitle: "Knowledge begins with curiosity.",
    description:
      "Make knowledge accessible, understandable and worth exploring. Learn not simply to remember, but to understand, question and discover.",
    icon: BookOpen,
    color: "#3566A2",
  },
  {
    number: "02",
    title: "Build.",
    subtitle: "Ideas deserve to become reality.",
    description:
      "Transform curiosity into creativity and theoretical knowledge into practical solutions. Experiment, make mistakes, discover and innovate.",
    icon: Lightbulb,
    color: "#AD493A",
  },
  {
    number: "03",
    title: "Share.",
    subtitle: "Knowledge grows when shared.",
    description:
      "Exchange ideas, contribute resources, collaborate with others and create a learning environment where everyone has an opportunity to grow.",
    icon: Users,
    color: "#52745B",
  },
];

/* ==========================================
   CURRENT PLATFORM
========================================== */

const offerings = [
  {
    number: "01",
    title: "The Notes",
    description:
      "Handwritten academic notes and organised study resources designed to make engineering concepts easier to understand.",
    icon: BookOpen,
    color: "#3566A2",
    href: "/notes",
    label: "Explore notes",
  },
  {
    number: "02",
    title: "The Journal",
    description:
      "A space for technical articles, engineering discoveries, research insights and ideas that deserve a closer look.",
    icon: PenLine,
    color: "#795F91",
    href: "/blog",
    label: "Read the journal",
  },
  {
    number: "03",
    title: "The Projects",
    description:
      "Exploring the practical side of engineering through experimentation, technology and meaningful problem-solving.",
    icon: Cpu,
    color: "#52745B",
    href: "/projects",
    label: "Discover projects",
  },
  {
    number: "04",
    title: "The Study Desk",
    description:
      "Productivity tools designed to help students organise their learning, maintain focus and develop consistent study habits.",
    icon: Clock3,
    color: "#AD493A",
    href: "/study-timer",
    label: "Start studying",
  },
];

/* ==========================================
   FUTURE VISION
========================================== */

const futureFeatures = [
  {
    title: "Intelligent learning",
    description:
      "AI-powered study assistance that helps students understand concepts, resolve doubts and explore subjects at their own pace.",
    icon: Sparkles,
    color: "#795F91",
  },
  {
    title: "Visual explanations",
    description:
      "Transforming complex concepts into engaging visual and video-based learning experiences.",
    icon: Video,
    color: "#AD493A",
  },
  {
    title: "Personalised assessments",
    description:
      "Adaptive practice tests, performance insights and meaningful feedback that help students identify areas for improvement.",
    icon: Target,
    color: "#3566A2",
  },
  {
    title: "Study communities",
    description:
      "Connecting students across institutions through collaborative learning, shared goals and community-driven study experiences.",
    icon: Users,
    color: "#52745B",
  },
  {
    title: "Interactive laboratories",
    description:
      "Making technical concepts more tangible through interactive experiments, simulations and practical exploration.",
    icon: FlaskConical,
    color: "#3566A2",
  },
  {
    title: "Beyond academics",
    description:
      "Helping students discover opportunities, develop practical skills and prepare for the next chapter of their careers.",
    icon: GraduationCap,
    color: "#9A7338",
  },
];

/* ==========================================
   HERO NOTEBOOK ILLUSTRATION
========================================== */

function NotebookIllustration() {
  return (
    <div className="mx-auto w-full max-w-[490px]">
      <svg
        viewBox="0 0 500 450"
        fill="none"
        aria-hidden="true"
        className="w-full"
      >
        {/* Background paper */}

        <g transform="rotate(12 250 220)">
          <rect
            x="115"
            y="42"
            width="275"
            height="350"
            rx="2"
            fill="#E8E0D1"
            stroke="#B9B2A4"
            strokeWidth="1.2"
          />

          {Array.from({ length: 15 }, (_, index) => (
            <line
              key={index}
              x1="132"
              y1={70 + index * 20}
              x2="371"
              y2={70 + index * 20}
              stroke="#CFC7B8"
              strokeWidth="0.8"
            />
          ))}
        </g>

        {/* Main notebook */}

        <g transform="rotate(-8 230 215)">
          <rect
            x="77"
            y="34"
            width="292"
            height="371"
            rx="3"
            fill="#D7CBB7"
            stroke="#22241F"
            strokeWidth="1.6"
          />

          <rect
            x="68"
            y="25"
            width="292"
            height="371"
            rx="3"
            fill="#FFFDF7"
            stroke="#22241F"
            strokeWidth="1.6"
          />

          {/* Notebook margin */}

          <line
            x1="106"
            y1="35"
            x2="106"
            y2="386"
            stroke="#AD493A"
            strokeOpacity="0.3"
            strokeWidth="1.2"
          />

          {/* Paper lines */}

          {Array.from({ length: 17 }, (_, index) => (
            <line
              key={index}
              x1="80"
              y1={58 + index * 19}
              x2="348"
              y2={58 + index * 19}
              stroke="#DCD8CE"
              strokeWidth="0.8"
            />
          ))}

          {/* Notebook binding */}

          {Array.from({ length: 10 }, (_, index) => (
            <g key={index}>
              <circle
                cx="80"
                cy={48 + index * 36}
                r="4"
                fill="#C8C1B4"
              />

              <path
                d={`M80 ${48 + index * 36}
                    C47 ${35 + index * 36},
                    47 ${63 + index * 36},
                    80 ${56 + index * 36}`}
                stroke="#494B43"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          ))}

          {/* Notebook heading */}

          <text
            x="124"
            y="75"
            fill="#77796D"
            fontFamily="monospace"
            fontSize="10"
            letterSpacing="2"
          >
            THE ELEVIT NOTEBOOK
          </text>

          <text
            x="122"
            y="130"
            fill="#22241F"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            fontSize="49"
          >
            Learn.
          </text>

          <text
            x="122"
            y="190"
            fill="#AD493A"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            fontSize="49"
          >
            Build.
          </text>

          <text
            x="122"
            y="250"
            fill="#52745B"
            fontFamily="Georgia, serif"
            fontWeight="bold"
            fontSize="49"
          >
            Share.
          </text>

          {/* Hand-drawn underline */}

          <path
            d="M121 263 Q205 253 298 265"
            stroke="#AD493A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          <path
            d="M128 269 Q210 264 283 271"
            stroke="#AD493A"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          <text
            x="123"
            y="305"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="15"
            fill="#6B6A61"
          >
            Every idea starts somewhere.
          </text>

          <text
            x="123"
            y="329"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="15"
            fill="#6B6A61"
          >
            This is where ours began.
          </text>

          <text
            x="330"
            y="378"
            textAnchor="end"
            fontFamily="monospace"
            fontSize="10"
            fill="#77796D"
          >
            PAGE 001
          </text>
        </g>

        {/* Sticky note */}

        <g transform="rotate(9 375 330)">
          <rect
            x="315"
            y="269"
            width="128"
            height="115"
            fill="#D1C9B6"
            opacity="0.35"
          />

          <rect
            x="309"
            y="263"
            width="128"
            height="115"
            fill="#F5E5A5"
            stroke="#CDBB78"
            strokeWidth="0.8"
          />

          <rect
            x="350"
            y="253"
            width="45"
            height="19"
            fill="#D4C6A4"
            opacity="0.65"
          />

          <text
            x="326"
            y="297"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="15"
            fill="#6C5834"
          >
            Stay curious.
          </text>

          <text
            x="326"
            y="321"
            fontFamily="Georgia, serif"
            fontStyle="italic"
            fontSize="15"
            fill="#6C5834"
          >
            Keep building.
          </text>

          <path
            d="M327 333 Q365 328 408 334"
            stroke="#AD493A"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>

        {/* Pencil */}

        <g transform="rotate(18 420 160)">
          <rect
            x="413"
            y="62"
            width="13"
            height="178"
            rx="1"
            fill="#AD493A"
            stroke="#78382D"
            strokeWidth="1"
          />

          <rect
            x="417"
            y="63"
            width="3"
            height="176"
            fill="#D98B79"
          />

          <rect
            x="413"
            y="49"
            width="13"
            height="14"
            fill="#B7B4A9"
            stroke="#77796D"
          />

          <rect
            x="413"
            y="38"
            width="13"
            height="12"
            rx="3"
            fill="#D8A298"
          />

          <path
            d="M413 240 L419.5 262 L426 240 Z"
            fill="#D8BD91"
            stroke="#8D7655"
          />

          <path
            d="M417 254 L419.5 262 L422 254 Z"
            fill="#33362E"
          />
        </g>

        {/* Handwritten annotation */}

        <text
          x="365"
          y="30"
          fontFamily="Georgia, serif"
          fontStyle="italic"
          fontSize="14"
          fill="#AD493A"
        >
          Work in progress!
        </text>

        <path
          d="M420 40 Q451 52 443 81"
          stroke="#AD493A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        <path
          d="M436 73 L443 82 L451 76"
          stroke="#AD493A"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <p className="mt-3 text-center font-technical text-[10px] uppercase tracking-[0.2em] text-graphite">
        An idea in the making.
      </p>
    </div>
  );
}

/* ==========================================
   ABOUT PAGE
========================================== */

export default function AboutPage() {
  return (
    <div className="elevit-paper min-h-screen">
      <Navbar />

      <main className="mx-auto max-w-[1350px] px-5 pb-12 pt-[125px] sm:px-10 lg:px-16 lg:pt-[155px]">

        {/* ==================================
            HERO
        ================================== */}

        <section className="grid items-center gap-12 border-b border-pencil pb-16 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className="min-w-0">

            <p className="elevit-label text-terracotta">
              The story behind ELEVIT
            </p>

            <h1 className="mt-7 font-editorial text-[clamp(2.8rem,6vw,6.2rem)] font-bold leading-[1.03] tracking-[-0.06em] text-ink">

              Built from
              <br />
              curiosity.

              <span className="mt-2 block text-terracotta">
                Designed for
              </span>

              <span className="relative inline-block max-w-full text-terracotta">
                possibility.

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
              Education is not just about knowing more.
              It is about discovering what you can do
              with what you know.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-7 text-graphite">
              An independent student-led initiative
              reimagining the way we learn, build,
              collaborate and grow.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/notes"
                className="elevit-primary group"
              >
                Explore ELEVIT

                <ArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                />
              </Link>

              <a
                href="#our-story"
                className="elevit-link inline-flex min-h-11 items-center gap-2 text-sm"
              >
                Read our story

                <ArrowRight size={17} aria-hidden="true" />
              </a>
            </div>
          </div>

          <NotebookIllustration />
        </section>

        {/* ==================================
            OUR STORY
        ================================== */}

        <section
          id="our-story"
          className="scroll-mt-32 border-b border-pencil py-16 lg:py-24"
        >
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">

            <div>
              <p className="elevit-label text-terracotta">
                01 / The beginning
              </p>

              <h2 className="mt-5 font-editorial text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-6xl">
                It started with
                <br />
                a simple
                <br />

                <span className="text-terracotta">
                  question.
                </span>
              </h2>

              <div className="mt-9 max-w-sm -rotate-2 border border-pencil bg-ivory p-6">
                <Quote
                  size={30}
                  strokeWidth={1.3}
                  className="mb-4 text-terracotta"
                  aria-hidden="true"
                />

                <p className="font-editorial text-xl italic leading-relaxed text-ink">
                  What if everything a student needed
                  to learn, explore, create and grow
                  could exist in one place?
                </p>

                <p className="mt-5 font-technical text-[10px] uppercase tracking-widest text-graphite">
                  The question behind ELEVIT
                </p>
              </div>
            </div>

            <div className="space-y-6 text-base leading-8 text-graphite lg:pt-10">

              <p>
                Between scattered study materials,
                endless browser tabs, approaching
                examinations, project deadlines and
                the constant search for opportunities,
                the student experience often becomes
                more complicated than it needs to be.
              </p>

              <p className="font-editorial text-2xl font-bold text-ink">
                ELEVIT was created to change that.
              </p>

              <p>
                Born from the experiences of an
                engineering student, ELEVIT is an
                independent learning and innovation
                platform built around the everyday
                realities of student life.
              </p>

              <p>
                What began as a simple idea has evolved
                through months of planning,
                experimentation, designing and
                development into a growing space for
                academic learning, technical exploration,
                creativity and collaboration.
              </p>

              <p>
                The ambition is to bring knowledge,
                technology and opportunity together
                within one thoughtfully designed
                environment, making learning more
                accessible, organised and meaningful.
              </p>

              <p>
                Not simply another destination on the
                internet, but a space that students
                can genuinely call their own.
              </p>

            </div>
          </div>
        </section>

        {/* ==================================
            BEYOND THE CLASSROOM
        ================================== */}

        <section className="border-b border-pencil py-16 lg:py-24">

          <p className="elevit-label text-terracotta">
            02 / What we believe
          </p>

          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-20">

            <div>
              <h2 className="font-editorial text-4xl font-bold leading-tight tracking-tight text-ink sm:text-6xl">
                Learning goes
                <br />

                <span className="text-terracotta">
                  beyond the classroom.
                </span>
              </h2>
            </div>

            <div className="space-y-5 text-base leading-8 text-graphite">
              <p>
                Learning should not end with an
                examination, a completed assignment
                or a university degree. It should
                lead to new questions, meaningful
                discoveries and the confidence to
                turn ideas into reality.
              </p>

              <p>
                Whether you are preparing for an
                examination, exploring an unfamiliar
                concept, building your first project
                or discovering a new area of interest,
                ELEVIT is designed to be a companion
                throughout that journey.
              </p>
            </div>

          </div>

          {/* Core philosophy cards */}

          <div className="mt-14 grid gap-5 md:grid-cols-3">

            {philosophy.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.number}
                  className="group relative flex min-w-0 flex-col border border-pencil bg-ivory p-7 motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:-translate-y-1 sm:p-9"
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[3px]"
                    style={{ backgroundColor: item.color }}
                  />

                  <div className="flex items-center justify-between">

                    <span className="font-technical text-xs tracking-widest text-graphite">
                      {item.number} /
                    </span>

                    <Icon
                      size={30}
                      strokeWidth={1.4}
                      style={{ color: item.color }}
                      aria-hidden="true"
                    />

                  </div>

                  <h3
                    className="mt-8 font-editorial text-5xl font-bold tracking-tight"
                    style={{ color: item.color }}
                  >
                    {item.title}
                  </h3>

                  <p className="mt-5 text-sm font-semibold leading-6 text-ink">
                    {item.subtitle}
                  </p>

                  <p className="mt-4 text-sm leading-7 text-graphite">
                    {item.description}
                  </p>
                </article>
              );
            })}

          </div>
        </section>

        {/* ==================================
            CURRENT OFFERINGS
        ================================== */}

        <section className="border-b border-pencil py-16 lg:py-24">

          <p className="elevit-label text-terracotta">
            03 / Inside ELEVIT
          </p>

          <h2 className="mt-5 font-editorial text-4xl font-bold tracking-tight text-ink sm:text-6xl">
            More than a collection
            <br className="hidden sm:block" />
            of study materials.
          </h2>

          <p className="mt-6 max-w-2xl text-base leading-8 text-graphite">
            Different aspects of student life deserve
            a place of their own. ELEVIT brings them
            together through a growing collection
            of resources, ideas and tools.
          </p>

          <div className="mt-12 border-t border-pencil">

            {offerings.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.number}
                  className="grid gap-5 border-b border-pencil py-9 md:grid-cols-[55px_1fr_auto] md:items-center"
                >

                  <span className="font-technical text-sm text-graphite">
                    {item.number} /
                  </span>

                  <div
                    className="border-l-[3px] pl-5 sm:pl-7"
                    style={{ borderColor: item.color }}
                  >

                    <div className="flex items-center gap-3">

                      <Icon
                        size={25}
                        strokeWidth={1.5}
                        style={{ color: item.color }}
                        aria-hidden="true"
                        className="shrink-0"
                      />

                      <h3 className="font-editorial text-2xl font-bold text-ink sm:text-3xl">
                        {item.title}
                      </h3>

                    </div>

                    <p className="mt-4 max-w-2xl text-sm leading-7 text-graphite">
                      {item.description}
                    </p>

                  </div>

                  <Link
                    href={item.href}
                    className="elevit-link group inline-flex min-h-11 w-fit items-center gap-3 text-sm md:ml-5"
                  >
                    {item.label}

                    <ArrowUpRight
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                    />

                  </Link>

                </article>
              );
            })}

          </div>
        </section>

        {/* ==================================
            FUTURE VISION
        ================================== */}

        <section className="border-b border-pencil py-16 lg:py-24">

          <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">

            <div>
              <p className="elevit-label text-terracotta">
                04 / Looking ahead
              </p>

              <h2 className="mt-5 font-editorial text-4xl font-bold leading-tight tracking-tight text-ink sm:text-6xl">
                Building for the
                <br />

                <span className="text-terracotta">
                  student of tomorrow.
                </span>
              </h2>
            </div>

            <div className="w-fit rotate-3 border border-dashed border-terracotta px-5 py-3">

              <p className="font-technical text-[11px] uppercase tracking-[0.18em] text-terracotta">
                The next chapter
              </p>

              <p className="mt-1 font-editorial text-lg italic text-terracotta">
                Still being written.
              </p>
            </div>

          </div>

          <p className="mt-8 max-w-3xl text-base leading-8 text-graphite">
            ELEVIT is not a finished idea. It is a
            continuously evolving vision for what
            education can become. We envision a
            future where technology makes learning
            more personal, exploration more interactive
            and collaboration more accessible.
          </p>

          <div className="mt-7 flex items-center gap-3">

            <span
              className="h-2 w-2 rounded-full bg-terracotta"
              aria-hidden="true"
            />

            <p className="font-technical text-[11px] uppercase tracking-widest text-graphite">
              Future vision and planned explorations
            </p>

          </div>

          <div className="mt-8 grid gap-px border border-pencil bg-pencil sm:grid-cols-2 lg:grid-cols-3">

            {futureFeatures.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="min-w-0 bg-ivory p-7 sm:p-9"
                >

                  <Icon
                    size={30}
                    strokeWidth={1.4}
                    style={{ color: item.color }}
                    aria-hidden="true"
                  />

                  <h3 className="mt-6 font-editorial text-2xl font-bold leading-tight text-ink">
                    {item.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-graphite">
                    {item.description}
                  </p>

                </article>
              );
            })}

          </div>

          <div className="mt-10 border-l-[3px] border-terracotta py-2 pl-6">

            <p className="max-w-3xl font-editorial text-2xl italic leading-relaxed text-ink sm:text-3xl">
              Technology should simplify education
              without taking away the human curiosity
              that makes learning extraordinary.
            </p>

          </div>

        </section>

        {/* ==================================
            FOUNDER SECTION
        ================================== */}

        <section className="border-b border-pencil py-16 lg:py-24">

          <p className="elevit-label text-terracotta">
            05 / The person behind the idea
          </p>

          <div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-20">

            <div>

              <h2 className="font-editorial text-4xl font-bold leading-tight tracking-tight text-ink sm:text-6xl">
                Built by a student.
                <br />

                <span className="text-terracotta">
                  Built for students.
                </span>

              </h2>

              <div className="mt-8 space-y-5 text-base leading-8 text-graphite">

                <p>
                  ELEVIT is the result of countless
                  ideas, experiments, redesigns,
                  development sessions and a genuine
                  desire to create something useful.
                </p>

                <p>
                  It is an independent initiative
                  built on the belief that meaningful
                  innovation does not necessarily begin
                  with a large organisation or an
                  extraordinary amount of resources.
                </p>

                <p>
                  Sometimes, it begins with an ordinary
                  student, a laptop and an idea worth
                  pursuing.
                </p>

              </div>

              <p className="mt-7 font-editorial text-xl font-bold italic text-ink">
                One idea. Endless possibilities.
              </p>

            </div>

            {/* Founder identity card */}

            <div className="relative mx-auto w-full max-w-[400px]">

              <div
                aria-hidden="true"
                className="absolute inset-0 rotate-3 border border-pencil bg-ivory"
              />

              <div className="relative border border-pencil bg-ivory p-8 sm:p-10">

                <div className="flex items-center justify-between">

                  <p className="font-technical text-[10px] uppercase tracking-[0.2em] text-graphite">
                    Behind the desk
                  </p>

                  <Code2
                    size={23}
                    strokeWidth={1.4}
                    className="text-terracotta"
                    aria-hidden="true"
                  />

                </div>

                <div className="mt-8 flex h-24 w-24 items-center justify-center rounded-full border border-terracotta bg-paper">

                  <span className="font-editorial text-4xl font-bold italic text-terracotta">
                    MK.
                  </span>

                </div>

                <p className="mt-7 font-technical text-[10px] uppercase tracking-widest text-terracotta">
                  Founder & Developer
                </p>

                <h3 className="mt-3 font-editorial text-3xl font-bold leading-tight text-ink">
                  Manchikalapati
                  <br />
                  Karthik
                </h3>

                <p className="mt-4 text-sm leading-7 text-graphite">
                  Engineering student.
                  <br />
                  Curious learner.
                  <br />
                  Independent creator.
                </p>

                <div className="mt-7 border-t border-pencil pt-5">

                  <p className="font-editorial text-lg italic leading-relaxed text-terracotta">
                    Learning something new.
                    <br />
                    Building something better.
                  </p>

                </div>

                <Link
                  href="/contact"
                  className="elevit-link group mt-6 inline-flex min-h-11 items-center gap-2 text-sm"
                >
                  Get in touch

                  <ArrowUpRight
                    size={17}
                    aria-hidden="true"
                    className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                  />

                </Link>

              </div>
            </div>

          </div>
        </section>

        {/* ==================================
            CONTRIBUTION
        ================================== */}

        <section className="py-16 lg:py-20">

          <div className="relative border border-pencil bg-ivory p-7 sm:p-12 lg:p-14">

            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[4px] bg-desk-accent-fill"
            />

            <div className="grid items-center gap-9 lg:grid-cols-[1fr_auto]">

              <div>

                <p className="elevit-label text-terracotta">
                  06 / An open invitation
                </p>

                <h2 className="mt-5 font-editorial text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
                  Good ideas grow
                  <br />
                  when shared.
                </h2>

                <p className="mt-6 max-w-2xl text-sm leading-7 text-graphite">
                  A useful set of notes, an interesting
                  engineering project, a technical
                  article or a simple suggestion can
                  make a difference to another student.
                  ELEVIT welcomes educational
                  contributions and meaningful
                  collaboration.
                </p>

                <Link
                  href="/contact"
                  className="elevit-primary group mt-7"
                >
                  Be part of ELEVIT

                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                    className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                  />

                </Link>
              </div>

              <div
                aria-hidden="true"
                className="mx-auto hidden rotate-6 border border-dashed border-terracotta bg-paper p-3 sm:block"
              >

                <div className="flex h-44 w-36 flex-col items-center justify-center border border-terracotta/40 px-3">

                  <p className="font-technical text-[9px] tracking-widest text-graphite">
                    MADE TO GROW
                  </p>

                  <Layers3
                    size={48}
                    strokeWidth={1.2}
                    className="my-5 text-terracotta"
                  />

                  <p className="font-editorial text-2xl font-bold text-terracotta">
                    ELEVIT.
                  </p>

                  <p className="mt-2 text-[9px] tracking-widest text-graphite">
                    TOGETHER
                  </p>

                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ==================================
            CLOSING STATEMENT
        ================================== */}

        <section className="border-y border-pencil py-16 text-center lg:py-24">

          <p className="elevit-label text-terracotta">
            To be continued...
          </p>

          <h2 className="mx-auto mt-7 max-w-4xl font-editorial text-4xl font-bold leading-[1.12] tracking-tight text-ink sm:text-6xl">
            The journey is
            <br />

            <span className="text-terracotta">
              just beginning.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-graphite">
            There is still much to learn, much to
            build and much to discover. ELEVIT will
            continue to evolve alongside the students
            who use it, the ideas that shape it and
            the possibilities that lie ahead.
          </p>

          <p className="mx-auto mt-8 max-w-2xl font-editorial text-xl italic leading-relaxed text-ink sm:text-2xl">
            The future of learning is not something
            we simply wait for.
          </p>

          <p className="mt-3 font-editorial text-2xl font-bold text-terracotta sm:text-3xl">
            It is something we build together.
          </p>

          <div className="mx-auto mt-10 h-px w-16 bg-terracotta" />

          <p className="mt-8 font-editorial text-2xl font-bold tracking-tight text-ink">
            ELEVIT.
          </p>

          <p className="mt-3 font-technical text-xs uppercase tracking-[0.25em] text-graphite">
            Learn. Build. Share.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-5">

            <Link
              href="/"
              className="elevit-primary group"
            >
              Back to the desk

              <ArrowRight
                size={18}
                aria-hidden="true"
                className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
              />

            </Link>

            <Link
              href="/contact"
              className="elevit-link inline-flex min-h-11 items-center gap-2 text-sm"
            >
              Let's connect

              <ArrowUpRight
                size={17}
                aria-hidden="true"
              />

            </Link>

          </div>
        </section>

        {/* PAGE END NOTE */}

        <div className="py-9 text-center">
          <p className="font-editorial text-sm italic text-graphite">
            Stay curious. Keep building. Never stop learning.
          </p>

          <p className="mt-3 font-technical text-[10px] uppercase tracking-[0.16em] text-graphite">
            An independent student-led initiative
          </p>
        </div>

      </main>

      <Footer />
    </div>
  );
}
