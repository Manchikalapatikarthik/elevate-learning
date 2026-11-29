
import Link from "next/link";

import {
  ArrowUpRight,
  Mail,
  Globe,
} from "lucide-react";

/* ==========================================
   CONTACT INFORMATION
========================================== */

const CONTACT_EMAIL =
  "elevateorbit.contribute@gmail.com";

const contributeLink =
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    "Contribution - ELEVIT"
  )}`;

/* ==========================================
   FOOTER NAVIGATION
========================================== */

const exploreLinks = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Handwritten Notes",
    href: "/notes",
  },
  {
    label: "Technical Journal",
    href: "/blog",
  },
  {
    label: "Projects",
    href: "/projects",
  },
  {
    label: "Study Timer",
    href: "/study-timer",
  },
];

const communityLinks = [
  {
    label: "About us",
    href: "/about",
  },
  {
    label: "Contact",
    href: "/contact",
  },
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
    label: "Admin Login",
    href: "/admin/login",
  },
];

/* ==========================================
   SHARED LINK STYLES
========================================== */

const footerLinkClass =
  "group inline-flex min-h-11 w-fit items-center gap-2 text-sm text-ink transition-colors hover:text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta";

function FooterArrow() {
  return (
    <ArrowUpRight
      size={14}
      strokeWidth={1.6}
      aria-hidden="true"
      className="shrink-0 text-graphite motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 group-hover:text-terracotta"
    />
  );
}

/* ==========================================
   UNIVERSAL FOOTER
========================================== */

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      aria-label="ELEVIT site footer"
      className="overflow-hidden bg-paper text-ink"
    >

      <div className="mx-auto max-w-[1350px] px-5 sm:px-10 lg:px-16">

        {/* TOP DIVIDER */}

        <div className="h-[2px] w-full bg-desk-ink-fill" />

        {/* MAIN FOOTER CONTENT */}

        <div className="grid gap-x-10 gap-y-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.85fr_0.85fr_1.35fr] lg:py-16">

          {/* ==========================================
              BRAND
          ========================================== */}

          <div className="sm:col-span-2 lg:col-span-1">

            <Link
              href="/"
              aria-label="ELEVIT home"
              className="font-brand inline-flex min-h-11 items-center text-[42px] font-extrabold leading-none tracking-[-0.065em] text-terracotta focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
            >

              ELEVIT.

            </Link>

            <p className="mt-5 font-editorial text-xl font-bold leading-snug">

              Built by a student.
              <br />
              For students.

            </p>

            <p className="mt-4 max-w-xs text-sm leading-7 text-graphite">

              A growing space for engineering
              education, practical learning and
              curious minds.

            </p>

            <div className="mt-6 flex items-center gap-2">

              <Globe
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-terracotta"
              />

              <Link
                href="/"
                className="text-xs text-graphite hover:text-terracotta"
              >

                elevateorbit.in

              </Link>

            </div>

          </div>

          {/* ==========================================
              EXPLORE
          ========================================== */}

          <nav aria-label="Footer learning navigation">

            <h2 className="mb-4 font-technical text-xs font-medium uppercase tracking-[0.18em] text-terracotta">

              Explore

            </h2>

            <ul>

              {exploreLinks.map((link) => (

                <li key={link.href}>

                  <Link
                    href={link.href}
                    className={footerLinkClass}
                  >

                    {link.label}

                    <FooterArrow />

                  </Link>

                </li>

              ))}

            </ul>

          </nav>

          {/* ==========================================
              COMMUNITY & LEGAL
          ========================================== */}

          <nav aria-label="Footer community navigation">

            <h2 className="mb-4 font-technical text-xs font-medium uppercase tracking-[0.18em] text-terracotta">

              ELEVIT

            </h2>

            <ul>

              {communityLinks.slice(0, 2).map(
                (link) => (

                  <li key={link.href}>

                    <Link
                      href={link.href}
                      className={footerLinkClass}
                    >

                      {link.label}

                      <FooterArrow />

                    </Link>

                  </li>

                )
              )}

              <li>

                <a
                  href={contributeLink}
                  className={footerLinkClass}
                >

                  Contribute

                  <FooterArrow />

                </a>

              </li>

              {communityLinks.slice(2).map(
                (link) => (

                  <li key={link.href}>

                    <Link
                      href={link.href}
                      className={footerLinkClass}
                    >

                      {link.label}

                      <FooterArrow />

                    </Link>

                  </li>

                )
              )}

            </ul>

          </nav>

          {/* ==========================================
              CONTACT
          ========================================== */}

          <div className="min-w-0 sm:col-span-2 lg:col-span-1">

            <h2 className="mb-5 font-technical text-xs font-medium uppercase tracking-[0.18em] text-terracotta">

              Let&apos;s connect

            </h2>

            <p className="text-sm leading-7 text-graphite">

              Have something to share,
              suggest or contribute?

              We would love to hear from you.

            </p>

            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="group mt-4 inline-flex min-h-11 max-w-full items-center gap-2 text-sm font-medium text-terracotta hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"
            >

              <Mail
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
                className="shrink-0"
              />

              <span className="min-w-0 break-all">

                {CONTACT_EMAIL}

              </span>

            </a>

            <div className="mt-6 border-t border-pencil pt-5">

              <p className="font-technical text-[10px] uppercase tracking-[0.15em] text-graphite">

                Created by

              </p>

              <Link
                href="/about"
                className="mt-2 inline-flex min-h-11 items-center font-editorial text-lg font-bold italic hover:text-terracotta"
              >

                Manchikalapati Karthik

              </Link>

            </div>

          </div>

        </div>

        {/* ==========================================
            COPYRIGHT ROW
        ========================================== */}

        <div className="flex flex-wrap items-center justify-between gap-5 border-t border-pencil py-7">

          <p className="text-xs leading-6 text-graphite">

            © {year} ELEVIT. All rights reserved.

          </p>

          <p className="font-editorial text-lg italic text-terracotta">

            Stay curious. Keep learning.

          </p>

        </div>

        {/* ==========================================
            DECORATIVE BRAND WORDMARK
        ========================================== */}

        <div
          aria-hidden="true"
          className="pointer-events-none select-none border-t border-pencil pt-6"
        >

          <svg
            viewBox="0 0 1100 145"
            className="block h-auto w-full"
          >

            <text
              x="550"
              y="118"
              textAnchor="middle"
              fontSize="128"
              fontWeight="800"
              letterSpacing="-6"
              fill="#E3DED2"
              fontFamily="Arial, sans-serif"
            >

              ELEVATE ORBIT.

            </text>

          </svg>

        </div>

      </div>

    </footer>
  );
}
