"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowRight, Search, X, BookOpen, Newspaper, Cpu, Video, Briefcase, FolderOpen } from "lucide-react";
import Navbar from "../components/Navbar";
import { notesCatalog } from "../../lib/notesCatalog";

const INTRO_SESSION_KEY = "elevateOrbitIntroPlayedThisSession";
const INTRO_DURATION = 4000; // milliseconds; all stages scale with this value
const PAPER = "#F6F3EA";
const ACCENT = "#AD493A";
const LETTERS = [
  { letter: "E", x: 71, width: 138 },
  { letter: "L", x: 212, width: 136 },
  { letter: "E", x: 355, width: 138 },
  { letter: "V", x: 507, width: 157 },
  { letter: "I", x: 627, width: 74 },
  { letter: "T", x: 741, width: 148 },
  { letter: ".", x: 857, width: 55 },
];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => { const p = clamp(v); return p * p * (3 - 2 * p); };
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AD493A]";
const linkStyle = `group inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-[#DCD8CE] underline-offset-8 hover:decoration-[#AD493A] ${focus}`;
const ecosystem = [
  { name: "ELEVIT Notes", title: "Study notes", description: "Semester-wise engineering notes, handwritten resources and exam preparation materials.", href: "/notes", icon: BookOpen, color: "#3566A2" },
  { name: "ELEVIT Insights", title: "The Journal", description: "Engineering blogs, research articles, technology trends and innovation insights.", href: "/blog", icon: Newspaper, color: "#795F91" },
  { name: "ELEVIT Labs", title: "Projects", description: "IoT systems, embedded projects, FPGA research, AI hardware and engineering innovation.", href: "/projects", icon: Cpu, color: "#52745B" },
  { name: "ELEVIT Media", title: "Concept videos", description: "Video explanations, tutorials, visual learning and AI-powered education.", status: "In development", icon: Video, color: "#AD493A" },
  { name: "ELEVIT Careers", title: "Careers", description: "Placement preparation, interview guidance and career roadmaps.", status: "Coming soon", icon: Briefcase, color: "#936B38" },
  { name: "ELEVIT Resources", title: "Student resources", description: "PDFs, cheat sheets, study materials and productivity resources.", href: "/notes", icon: FolderOpen, color: "#397B7C" },
];
const footerGroups = [
  { title: "Explore", links: [["About ELEVIT", "/about"], ["Notes", "/notes"], ["Journal", "/blog"], ["Projects", "/projects"], ["Study Timer", "/study-timer"]] },
  { title: "Legal & support", links: [["Privacy Policy", "/privacy-policy"], ["Terms & Conditions", "/terms"], ["Disclaimer", "/disclaimer"], ["Contact Us", "/contact"], ["Admin Login", "/admin/login"]] },
];

export default function Home() {
  const [intro, setIntro] = useState<"checking" | "playing" | "done">("checking");
  const [firstVisitIntro, setFirstVisitIntro] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const patternId = `elevit-dots-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const suggestionsId = useId();
  const introPlaying = intro === "playing";
  const [searchQuery, setSearchQuery] = useState("");
  const [searchActive, setSearchActive] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const finishIntro = useCallback(() => {
    try { sessionStorage.setItem(INTRO_SESSION_KEY, "true"); } catch { /* storage unavailable */ }
    setIntro("done");
  }, []);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(INTRO_SESSION_KEY) === "true") {
        setIntro("done");
        return;
      }
    } catch { /* continue without storage */ }
    setFirstVisitIntro(true);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (preference.matches) { finishIntro(); return; }
    const rect = wordmarkRef.current?.getBoundingClientRect();
    if (rect) setOffsetY(window.innerHeight / 2 - (rect.top + rect.height / 2));
    setIntro("playing");
  }, [finishIntro]);

  useEffect(() => {
    if (!introPlaying) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const time = Math.min(now - start, INTRO_DURATION);
      setElapsed(time);
      if (time < INTRO_DURATION) frame = requestAnimationFrame(tick);
      else finishIntro();
    };
    frame = requestAnimationFrame(tick);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference = () => { if (preference.matches) finishIntro(); };
    const onResize = () => finishIntro();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") finishIntro(); };
    preference.addEventListener("change", onPreference);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", onPreference);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [introPlaying, finishIntro]);

  // Keep the existing contribution widget event. Delay it after the opening.
  useEffect(() => {
    if (!firstVisitIntro || intro !== "done") return;
    const timer = window.setTimeout(() => {
      window.dispatchEvent(new Event("elevate:transition-complete"));
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [firstVisitIntro, intro]);

  const closeSearch = () => {
    setSearchActive(false);
    setShowSuggestions(false);
    setSearchQuery("");
  };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && searchActive) closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchActive]);

  // NORMALIZE SEARCH TEXT
  const normalizeText = (value: string) => {
    return value
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  // SEARCH SUGGESTIONS
  const searchSuggestions = useMemo(() => {
    const query = normalizeText(searchQuery);

    if (!query) {
      return notesCatalog.slice(0, 10);
    }

    const queryWords = query.split(" ");

    return notesCatalog
      .map((item) => {
        const name = normalizeText(item.name);
        const aliases = (item.aliases ?? []).map(normalizeText);
        const semester = normalizeText(item.semester);

        let score = 0;

        if (name === query) score = 100;
        else if (aliases.includes(query)) score = 95;
        else if (name.startsWith(query)) score = 90;
        else if (aliases.some((alias) => alias.startsWith(query))) score = 85;
        else if (
          queryWords.some((queryWord) =>
            name.split(" ").some((word) => word.startsWith(queryWord))
          )
        ) {
          score = 80;
        } else if (name.includes(query)) score = 70;
        else if (aliases.some((alias) => alias.includes(query))) score = 65;
        else if (semester.includes(query)) score = 40;

        return { ...item, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
  }, [searchQuery]);

  // FIND BEST MATCH
  const findBestMatch = (query: string) => {
    const normalizedQuery = normalizeText(query);

    return notesCatalog
      .map((item) => {
        const name = normalizeText(item.name);
        const aliases = (item.aliases ?? []).map(normalizeText);

        let score = 0;

        if (name === normalizedQuery) score = 100;
        else if (aliases.includes(normalizedQuery)) score = 95;
        else if (name.startsWith(normalizedQuery)) score = 90;
        else if (aliases.some((alias) => alias.startsWith(normalizedQuery))) {
          score = 85;
        } else if (name.includes(normalizedQuery)) score = 70;
        else if (aliases.some((alias) => alias.includes(normalizedQuery))) {
          score = 65;
        }

        return { item, score };
      })
      .filter((result) => result.score > 0)
      .sort((a, b) => b.score - a.score)[0];
  };

  // HANDLE SEARCH
  const handleSearch = (value?: string) => {
    const query = (value ?? searchQuery).trim();

    if (!query) {
      setSearchActive(true);
      setShowSuggestions(true);
      return;
    }

    const bestMatch = findBestMatch(query);

    setSearchActive(false);
    setShowSuggestions(false);

    if (bestMatch?.item.route) {
      window.location.assign(bestMatch.item.route);
      return;
    }

    window.location.assign(
      `/notes?search=${encodeURIComponent(query)}`
    );
  };

  // HANDLE SUGGESTION CLICK
  const handleSuggestionClick = (name: string) => {
    const item = notesCatalog.find(
      (subject) => subject.name === name
    );

    if (!item) {
      handleSearch(name);
      return;
    }

    setSearchQuery("");
    setSearchActive(false);
    setShowSuggestions(false);

    if (item.route) {
      window.location.assign(item.route);
      return;
    }

    window.location.assign(
      `/notes?search=${encodeURIComponent(item.name)}`
    );
  };

  // OPEN SEARCH
  const openSearch = () => {
    setSearchActive(true);
    setShowSuggestions(true);
  };

  // NAVIGATION
  const goToNotes = () => {
    setSearchActive(false);
    setShowSuggestions(false);
    setSearchQuery("");
    window.location.assign("/notes");
  };

  // A single SVG heading is used during the opening AND on the finished page.
  // Stage timings are fractions of the full duration, so speed is configurable.
  const t = introPlaying ? elapsed / INTRO_DURATION : 1;
  const progress = Math.round(clamp(t / 0.25) * 100);
  const counterOpacity = introPlaying ? 1 - smooth((t - 0.25) / 0.055) : 0;
  const solid = introPlaying ? smooth((t - 0.59) / 0.12) : 1;
  const travel = introPlaying ? 1 - smooth((t - 0.70) / 0.13) : 0;
  const coverOpacity = intro === "checking" ? 1 : 1 - smooth((t - 0.83) / 0.17);

  return (
    <>
      {/* Before hydration the cover prevents a flash of the completed homepage.
          The noscript rule keeps static content visible when JS is disabled. */}
      <noscript><style>{`.elevit-opening-cover{display:none!important}.elevit-wordmark{visibility:visible!important}`}</style></noscript>
      {intro !== "done" && (
        <div aria-hidden="true" className="elevit-opening-cover fixed inset-0 z-[1000]" style={{ backgroundColor: PAPER, opacity: coverOpacity }} />
      )}
      {introPlaying && (
        <button type="button" onClick={finishIntro} className={`fixed bottom-6 right-6 z-[1002] min-h-11 border border-[#DCD8CE] bg-[#F6F3EA] px-4 text-sm text-[#22241F] ${focus}`}>
          Skip intro <span aria-hidden="true">→</span>
        </button>
      )}

      <main inert={introPlaying} className="elevit-paper min-h-screen">
        {/* Keep your current Navbar and its authentication/navigation behaviour. */}
        <Navbar />

        <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-16">
          <section className="border-b border-[#DCD8CE] pb-12 pt-28 sm:pb-16 sm:pt-32" aria-labelledby="elevit-title">
            <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#6B6A61]">
              <span>An independent student initiative</span>
              <span className="hidden sm:inline">The Study Desk / 01</span>
            </div>

            <h1 id="elevit-title" ref={wordmarkRef} aria-label="ELEVIT — Elevate Orbit" className="elevit-wordmark relative my-5 sm:my-8" style={{ zIndex: introPlaying ? 1001 : undefined, transform: introPlaying ? `translateY(${offsetY * travel}px)` : undefined, visibility: intro === "checking" ? "hidden" : "visible" }}>
              <svg viewBox="0 0 900 220" className="block h-auto w-full overflow-visible" fontFamily="var(--font-space-grotesk), Arial, Helvetica, sans-serif" fontWeight="900" aria-hidden="true">
                <defs>
                  <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse">
                    <circle cx="3" cy="3" r="2.1" fill={ACCENT} />
                  </pattern>
                </defs>
                {introPlaying && (
                  <text x="880" y="181" fontSize="182" textAnchor="end" fill={`url(#${patternId})`} opacity={counterOpacity} style={{ fontVariantNumeric: "tabular-nums" }}>{String(progress).padStart(3, "0")}%</text>
                )}
                {LETTERS.map(({letter, x, width}, index) => {
                  const appear = introPlaying ? smooth((t - 0.28 - index * 0.009) / 0.035) : 1;
                  const align = introPlaying ? smooth((t - 0.39 - index * 0.009) / 0.17) : 1;
                  const dy = (index % 2 === 0 ? -44 : 44) * (1 - align);
                  return (
                    <g key={index} transform={`translate(0 ${dy})`} opacity={appear}>
                      {introPlaying && <text x={x} y="181" fontSize="220" textAnchor="middle" textLength={width} lengthAdjust="spacingAndGlyphs" fill={`url(#${patternId})`} opacity={1 - solid}>{letter}</text>}
                      <text x={x} y="181" fontSize="220" textAnchor="middle" textLength={width} lengthAdjust="spacingAndGlyphs" fill={ACCENT} opacity={solid}>{letter}</text>
                    </g>
                  );
                })}
              </svg>
            </h1>

            <div className="grid gap-7 md:grid-cols-[1.15fr_1fr] md:items-end lg:gap-16">
              <h2 className="text-[clamp(2rem,5.3vw,5rem)] font-semibold leading-[1.03] tracking-[-0.06em]">
                Things I learn.<br />Things I build.<br />Things I share.
              </h2>
              <div className="max-w-lg">
                <p className="text-base leading-7 text-[#6B6A61] sm:text-lg">A little corner of the internet for curious engineering students. Free handwritten notes, practical projects, research, innovation, careers, AI tools and technology — all in one place.</p>
                <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                  <button type="button" onClick={goToNotes} className={linkStyle}>Explore notes <ArrowUpRight size={17} className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1" /></button>
                  <Link href="/blog" className={linkStyle}>Read the Journal <ArrowUpRight size={17} /></Link>
                </div>
              </div>
            </div>

            {/* Existing notes catalogue search, now inline instead of a floating overlay. */}
            <div className="mt-10 max-w-3xl sm:mt-14" onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setShowSuggestions(false);
            }}>
              <label htmlFor="elevit-subject-search" className="mb-2 block text-xs font-semibold uppercase tracking-widest text-[#6B6A61]">Find your subject</label>
              <form role="search" onSubmit={(event) => { event.preventDefault(); handleSearch(); }} className="flex min-h-14 items-center gap-2 border border-[#6B6A61] bg-[#FFFDF7] p-2 focus-within:border-[#AD493A] focus-within:ring-2 focus-within:ring-[#AD493A] focus-within:ring-offset-2 focus-within:ring-offset-[#F6F3EA]">
                <Search aria-hidden="true" size={20} className="ml-2 shrink-0 text-[#6B6A61]" />
                <input ref={searchInput} id="elevit-subject-search" type="search" value={searchQuery} onFocus={openSearch} onChange={(event) => { setSearchQuery(event.target.value); setSearchActive(true); setShowSuggestions(true); }} placeholder="Search subjects, notes, units…" autoComplete="off" aria-controls={showSuggestions ? suggestionsId : undefined} className="min-h-11 min-w-0 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-[#6B6A61]" />
                {searchActive && <button type="button" onClick={closeSearch} aria-label="Close search" className={`flex h-11 w-11 shrink-0 items-center justify-center ${focus}`}><X size={19} /></button>}
                <button type="submit" className={`flex min-h-11 shrink-0 items-center gap-2 bg-[#22241F] px-3 text-sm font-semibold text-white hover:bg-[#AD493A] sm:px-5 ${focus}`}><span>Search</span><ArrowRight size={16} className="hidden sm:block" /></button>
              </form>
              {searchActive && showSuggestions && (
                <div id={suggestionsId} className="max-h-80 overflow-y-auto border-x border-b border-[#DCD8CE] bg-[#FFFDF7]">
                  <p className="border-b border-[#DCD8CE] px-4 py-3 text-xs uppercase tracking-widest text-[#6B6A61]">{searchQuery.trim() ? "Matching content" : "Explore subjects"}</p>
                  {searchSuggestions.length ? searchSuggestions.map((item) => (
                    <button key={`${item.semester}-${item.name}`} type="button" onClick={() => handleSuggestionClick(item.name)} className={`group flex min-h-14 w-full items-center justify-between gap-3 border-b border-[#DCD8CE] px-4 py-3 text-left hover:bg-[#F6F3EA] ${focus}`}>
                      <span><span className="block font-medium group-hover:text-[#AD493A]">{item.name}</span><span className="block text-xs text-[#6B6A61]">{item.semester}{item.route ? "" : " · Notes coming soon"}</span></span><ArrowUpRight size={18} className="shrink-0 text-[#AD493A]" />
                    </button>
                  )) : <p role="status" className="p-4 text-sm text-[#6B6A61]">No matching content found. Try a subject name, abbreviation or semester.</p>}
                </div>
              )}
            </div>
            <p className="mt-8 text-sm font-medium text-[#6B6A61]">Learn. <span className="text-[#AD493A]">Build.</span> Grow.</p>
          </section>

          <section className="py-12 sm:py-16" aria-labelledby="ecosystem-title">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div><p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6B6A61]">02 / Explore the ecosystem</p><h2 id="ecosystem-title" className="text-4xl font-semibold tracking-[-0.055em] sm:text-6xl">Start anywhere.</h2></div>
              <p className="max-w-sm text-sm leading-6 text-[#6B6A61]">A student-centered space for learning, innovation, research, projects and career development.</p>
            </div>
            <div className="border-t border-[#DCD8CE]">
              {ecosystem.map((item, index) => {
                const Icon = item.icon;
                const row = <><span className="flex items-center gap-3 text-xs text-[#6B6A61]"><span>{String(index + 1).padStart(2, "0")}</span><Icon size={19} aria-hidden="true" /></span><span><span className="block text-2xl font-semibold tracking-[-0.035em] transition-colors group-hover:text-[#AD493A] sm:text-4xl">{item.title}</span><span className="mt-1 block text-xs text-[#6B6A61]">{item.name}</span></span><span className="col-start-2 text-sm leading-6 text-[#6B6A61] md:col-start-auto">{item.description}{item.status && <span className="mt-1 block text-xs font-semibold uppercase tracking-wide">{item.status}</span>}</span>{item.href && <ArrowUpRight aria-hidden="true" size={25} className="col-start-3 row-start-1 text-[#AD493A] motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1 md:col-start-auto md:row-start-auto" />}</>;
                const classes = `group grid min-h-24 grid-cols-[3.5rem_1fr_1.75rem] items-center gap-x-3 gap-y-2 border-b border-[#DCD8CE] px-1 py-5 md:grid-cols-[4rem_1.15fr_1fr_2rem] md:gap-6 ${focus}`;
                return item.href ? <Link key={item.name} href={item.href} className={classes} style={{ borderLeft: `3px solid ${item.color}`, paddingLeft: 12 }}>{row}</Link> : <div key={item.name} className={classes} style={{ borderLeft: `3px solid ${item.color}`, paddingLeft: 12 }}>{row}</div>;
              })}
            </div>
          </section>

          <section className="grid gap-6 border-y border-[#DCD8CE] py-12 sm:py-16 md:grid-cols-[1.1fr_1fr] md:items-center" aria-labelledby="journal-feature">
            <div><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#6B6A61]">03 / From the Journal</p><h2 id="journal-feature" className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Why ESP32?</h2><p className="mt-3 text-lg leading-7 text-[#6B6A61]">The little board that makes student projects smarter.</p></div>
            <div><p className="max-w-md leading-7 text-[#6B6A61]">Engineering beyond the classroom: concepts, embedded systems and ideas worth exploring.</p><Link href="/blog" className={`${linkStyle} mt-3`}>Explore the Journal <ArrowUpRight size={18} /></Link></div>
          </section>

          <section className="grid gap-5 py-12 sm:py-16 md:grid-cols-[1fr_1fr] md:items-center" aria-labelledby="about-elevit">
            <div><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#6B6A61]">04 / A note from the desk</p><h2 id="about-elevit" className="text-4xl font-semibold tracking-[-0.05em] sm:text-5xl">Built by a student,<br />for students.</h2></div>
            <div><p className="max-w-md leading-7 text-[#6B6A61]">ELEVIT is an independent learning space for sharing what we learn, build and discover. Engineering should feel accessible, practical and worth exploring.</p><Link href="/about" className={`${linkStyle} mt-3`}>The story behind ELEVIT <ArrowUpRight size={18} /></Link></div>
          </section>

          {/* Existing legal, admin, contribution and study timer links retained. */}
          <footer className="border-t border-[#DCD8CE] py-10">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
              <div><Link href="/" className={`inline-flex min-h-11 items-center text-3xl font-extrabold tracking-tight text-[#AD493A] ${focus}`}>ELEVIT.</Link><p className="mt-3 max-w-xs text-sm leading-6 text-[#6B6A61]">A student-centered platform for engineering education, innovation, research and technology.</p><p className="mt-3 font-medium">Learn. Build. Grow.</p></div>
              {footerGroups.map((group) => <div key={group.title}><h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#6B6A61]">{group.title}</h3><div className="flex flex-col items-start">{group.links.map(([label, href]) => <Link key={href} href={href} className={`inline-flex min-h-11 items-center text-sm hover:text-[#AD493A] ${focus}`}>{label}</Link>)}{group.title === "Legal & support" && <a href="mailto:elevateorbit.contribute@gmail.com" className={`inline-flex min-h-11 items-center text-sm hover:text-[#AD493A] ${focus}`}>Contributions <ArrowUpRight size={14} className="ml-1" /></a>}</div></div>)}
            </div>
            <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-[#DCD8CE] pt-6 text-xs text-[#6B6A61]"><p>© {new Date().getFullYear()} ELEVIT – Elevate Orbit. All rights reserved.</p><p>Built for curious minds and future innovators.</p></div>
          </footer>
        </div>
      </main>
    </>
  );
}
