import Link from "next/link";
import { Mail } from "lucide-react";
import InstagramLink from "./InstagramLink";

const links = [
  { label: "Home", href: "/" },
  { label: "Notes", href: "/notes" },
  { label: "Journal", href: "/blog" },
  { label: "Projects", href: "/projects" },
  { label: "Study Timer", href: "/study-timer" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-pencil bg-paper text-ink">
      <div className="mx-auto max-w-[1350px] px-5 py-10 sm:px-10 lg:px-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <Link href="/" aria-label="ELEVIT home" className="elevit-brand text-3xl text-terracotta">ELEVIT.</Link>
            <p className="mt-3 font-editorial text-lg text-ink">Learn. Build. Share.</p>
            <p className="mt-2 text-sm text-graphite">Built by a student. For students.</p>
            <p className="mt-6 font-technical text-[10px] uppercase tracking-widest text-graphite">Stay connected</p>
            <div className="mt-3 flex items-center gap-3">
              <InstagramLink variant="icon" />
              <a href="mailto:elevateorbit.contribute@gmail.com" aria-label="Email ELEVIT" title="Email ELEVIT" className="inline-flex h-11 w-11 items-center justify-center border border-pencil text-terracotta hover:border-terracotta hover:bg-terracotta hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta"><Mail size={21} strokeWidth={1.6} aria-hidden="true" /></a>
            </div>
          </div>
          <nav aria-label="Footer navigation">
            <p className="font-technical text-xs uppercase tracking-widest text-graphite">Explore ELEVIT</p>
            <div className="mt-4 grid grid-cols-2 gap-x-6">{links.map(link=><Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-sm text-graphite hover:text-terracotta">{link.label}</Link>)}</div>
          </nav>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-pencil pt-5 text-xs text-graphite">
          <p>© {new Date().getFullYear()} ELEVIT.</p>
          <div className="flex flex-wrap gap-5"><Link href="/privacy-policy" className="inline-flex min-h-11 items-center hover:text-terracotta">Privacy Policy</Link><Link href="/terms" className="inline-flex min-h-11 items-center hover:text-terracotta">Terms &amp; Conditions</Link></div>
        </div>
      </div>
    </footer>
  );
}
