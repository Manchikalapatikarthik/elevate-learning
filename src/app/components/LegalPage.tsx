
import type { ReactNode } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  ShieldCheck,
  FileText,
} from "lucide-react";

import Navbar from "./Navbar";
import Footer from "./Footer";

/* ==========================================
   TYPES
========================================== */

type LegalSection = {
  title: string;
  content: ReactNode;
};

type LegalPageProps = {
  title: string;
  documentNumber: string;
  description: string;
  lastUpdated?: string;
  sections: LegalSection[];
  notice?: ReactNode;
  closing?: ReactNode;
};

/* ==========================================
   RELATED LEGAL DOCUMENTS
========================================== */

const legalLinks = [
  {
    label: "Privacy Policy",
    href: "/privacy-policy",
  },
  {
    label: "Terms & Conditions",
    href: "/terms",
  },
  {
    label: "Disclaimer",
    href: "/disclaimer",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

/* ==========================================
   SHARED LEGAL PAGE
========================================== */

export default function LegalPage({
  title,
  documentNumber,
  description,
  lastUpdated,
  sections,
  notice,
  closing,
}: LegalPageProps) {
  return (
    <div
      id="legal-top"
      className="elevit-paper min-h-screen"
    >

      <Navbar />

      <main className="mx-auto max-w-[1350px] px-5 pb-16 pt-[125px] sm:px-10 lg:px-16 lg:pt-[145px]">

        {/* DOCUMENT HEADER */}

        <header className="border-b border-pencil pb-10">

          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2 text-sm text-graphite hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
          >

            <ArrowLeft
              size={17}
              aria-hidden="true"
              className="motion-safe:transition-transform motion-safe:group-hover:-translate-x-1"
            />

            Back to ELEVIT

          </Link>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4">

            <p className="elevit-label text-terracotta">

              The Legal Desk / Document {documentNumber}

            </p>

            <FileText
              size={27}
              strokeWidth={1.3}
              className="text-terracotta"
              aria-hidden="true"
            />

          </div>

          <h1 className="mt-6 max-w-5xl font-editorial text-[clamp(2.8rem,7vw,6.5rem)] font-bold leading-[1.05] tracking-[-0.055em] text-ink">

            {title}

            <span className="text-terracotta">
              .
            </span>

          </h1>

          <svg
            viewBox="0 0 180 12"
            aria-hidden="true"
            className="mt-4 h-3 w-32 text-terracotta"
          >

            <path
              d="M3 8 Q85 1 177 7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
            />

          </svg>

          <p className="mt-6 max-w-3xl text-base leading-8 text-graphite sm:text-lg">

            {description}

          </p>

          {lastUpdated && (

            <div className="mt-6 flex items-center gap-2 text-xs text-graphite">

              <CalendarDays
                size={17}
                strokeWidth={1.5}
                aria-hidden="true"
              />

              Last updated: {lastUpdated}

            </div>

          )}

        </header>

        {/* DOCUMENT LAYOUT */}

        <div className="grid items-start gap-8 py-10 lg:grid-cols-[245px_minmax(0,1fr)] lg:gap-12">

          {/* TABLE OF CONTENTS */}

          <aside className="min-w-0 lg:sticky lg:top-[105px]">

            <nav
              aria-label={`${title} table of contents`}
              className="border border-pencil bg-ivory p-5 lg:max-h-[calc(100vh-130px)] lg:overflow-y-auto"
            >

              <p className="font-technical text-[10px] uppercase tracking-[0.2em] text-terracotta">

                Document index

              </p>

              <h2 className="mt-3 font-editorial text-2xl font-bold">

                Contents

              </h2>

              <div className="mt-4 h-px bg-pencil" />

              <ol className="mt-3">

                {sections.map((section, index) => (

                  <li key={index}>

                    <a
                      href={`#legal-section-${index + 1}`}
                      className="group flex min-h-11 items-start gap-3 py-3 text-xs leading-5 text-graphite transition-colors hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terracotta"
                    >

                      <span className="shrink-0 font-technical text-[10px] text-terracotta">

                        {String(index + 1).padStart(2, "0")}

                      </span>

                      <span>

                        {section.title.replace(
                          /^\d+\.\s*/,
                          ""
                        )}

                      </span>

                    </a>

                  </li>

                ))}

              </ol>

              <div className="mt-4 border-t border-pencil pt-4">

                <a
                  href="#legal-top"
                  className="inline-flex min-h-11 items-center gap-2 text-xs text-terracotta hover:underline"
                >

                  <ArrowUp
                    size={14}
                    aria-hidden="true"
                  />

                  Back to top

                </a>

              </div>

            </nav>

          </aside>

          {/* DOCUMENT CONTENT */}

          <div className="min-w-0 border border-pencil bg-ivory p-6 sm:p-10 lg:p-12">

            {/* IMPORTANT NOTICE */}

            {notice && (

              <div className="mb-9 flex items-start gap-4 border-l-[3px] border-sage bg-desk-green p-5">

                <ShieldCheck
                  size={25}
                  strokeWidth={1.4}
                  className="mt-1 shrink-0 text-sage"
                  aria-hidden="true"
                />

                <div className="text-sm leading-7 text-ink">

                  {notice}

                </div>

              </div>

            )}

            {/* ALL LEGAL SECTIONS */}

            {sections.map((section, index) => (

              <section
                key={index}
                id={`legal-section-${index + 1}`}
                aria-labelledby={`legal-heading-${index + 1}`}
                className="scroll-mt-[110px] border-b border-pencil py-9 first:pt-0"
              >

                <p className="font-technical text-[10px] uppercase tracking-[0.18em] text-terracotta">

                  Section {String(index + 1).padStart(2, "0")}

                </p>

                <h2
                  id={`legal-heading-${index + 1}`}
                  className="mt-3 font-editorial text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl"
                >

                  {section.title.replace(
                    /^\d+\.\s*/,
                    ""
                  )}

                </h2>

                <div className="mt-5 break-words text-[15px] leading-[1.9] text-graphite sm:text-base [&_strong]:font-semibold [&_strong]:text-ink [&_a]:break-words [&_a]:text-terracotta [&_a]:underline [&_a]:underline-offset-4 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-terracotta [&_li::marker]:text-terracotta">

                  {section.content}

                </div>

              </section>

            ))}

            {/* END OF DOCUMENT */}

            {closing && (

              <div className="mt-9 border border-pencil bg-paper p-6 text-center">

                {closing}

              </div>

            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">

              <p className="font-technical text-[10px] uppercase tracking-[0.15em] text-graphite">

                End of document

              </p>

              <a
                href="#legal-top"
                className="group inline-flex min-h-11 items-center gap-2 text-sm font-medium text-terracotta hover:underline"
              >

                Back to top

                <ArrowUp
                  size={17}
                  aria-hidden="true"
                  className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"
                />

              </a>

            </div>

          </div>

        </div>

        {/* RELATED LEGAL DOCUMENTS */}

        <section className="border-t border-pencil py-10">

          <p className="elevit-label text-terracotta">

            More information

          </p>

          <h2 className="mt-4 font-editorial text-3xl font-bold">

            Other important documents.

          </h2>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">

            {legalLinks.map((item) => (

              <Link
                key={item.href}
                href={item.href}
                className="group flex min-h-14 items-center justify-between gap-3 border border-pencil bg-ivory p-4 text-sm font-medium transition-colors hover:border-terracotta hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
              >

                {item.label}

                <ArrowUpRight
                  size={17}
                  aria-hidden="true"
                  className="shrink-0 text-terracotta motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1"
                />

              </Link>

            ))}

          </div>

        </section>

      </main>

      <Footer />

    </div>
  );
}
