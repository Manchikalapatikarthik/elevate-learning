import TimerHost from "./study-timer/TimerHost";

import type { Metadata } from "next";

import {
  Geist,
  Geist_Mono,
  Inter,
  Space_Grotesk,
} from "next/font/google";

import { Analytics } from "@vercel/analytics/react";

import ContributeWidget from "./components/ContributeWidget";

import "./globals.css";
import { ThemeSync } from "./components/StudyLamp";

/* ==========================================
   ELEVIT TYPOGRAPHY
========================================== */

// Retained for compatibility with existing pages.

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Technical labels and numerical information.

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

// Primary body font.

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

// Brand and display typography.

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

/* ==========================================
   WEBSITE INFORMATION
========================================== */

const siteName = "ELEVIT";

const siteUrl = "https://www.elevateorbit.in";

const siteTitle =
  "ELEVIT – Free Engineering Notes & Learning Resources";

const siteDescription =
  "Explore free handwritten engineering notes, technical articles, practical projects and student learning resources. Built by a student, for students.";

/* ==========================================
   SEO METADATA
========================================== */

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: siteTitle,
    template: "%s | ELEVIT",
  },

  description: siteDescription,

  applicationName: siteName,

  /* OPEN GRAPH */

  openGraph: {
    type: "website",

    locale: "en_IN",

    url: siteUrl,

    siteName: siteName,

    title: siteTitle,

    description: siteDescription,
  },

  /* TWITTER / X */

  twitter: {
    card: "summary",

    title: siteTitle,

    description: siteDescription,
  },

  /* SEARCH ENGINE INDEXING */

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

/* ==========================================
   ROOT LAYOUT
========================================== */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning lang="en"
      data-scroll-behavior="smooth"
      className={`
        ${geistSans.variable}
        ${geistMono.variable}
        ${inter.variable}
        ${spaceGrotesk.variable}
        h-full
        antialiased
      `}
    >
      
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "(function(){try{document.documentElement.dataset.elevitTheme=localStorage.getItem('elevit-theme')==='dark'?'dark':'light';}catch(e){}})();",
          }}
        />
      </head>

      <body className="min-h-full flex flex-col">
        <ThemeSync />

        {/* WEBSITE CONTENT */}

        <TimerHost />
        {children}

        {/* GLOBAL CONTRIBUTION POPUP */}

        <ContributeWidget />

        {/* VERCEL ANALYTICS */}

        <Analytics />

      </body>
    </html>
  );
}
