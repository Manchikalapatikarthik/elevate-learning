"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, LogOut, Menu, Timer, UserCircle, X } from "lucide-react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "../../firebase";
import { signOutStudent } from "../../lib/studentAuth";
import StudyLamp from "./StudyLamp";

const navLinks = [
  { label: "Notes", href: "/notes" },
  { label: "Journal", href: "/blog" },
  { label: "Projects", href: "/projects" },
  { label: "Clans", href: "/clans" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-terracotta";
const iconButton = `relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-sm text-ink transition-colors hover:bg-desk-hover hover:text-terracotta ${focus}`;
const menuLink = `flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm text-ink transition-colors hover:bg-desk-hover hover:text-terracotta ${focus}`;

function Avatar({ user }: { user: User | null }) {
  if (!user) return <UserCircle size={26} strokeWidth={1.7} aria-hidden="true" />;
  if (user.photoURL) {
    return (
      // Firebase profile photos may come from external providers.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={user.photoURL} alt="" width={30} height={30} referrerPolicy="no-referrer" className="h-[30px] w-[30px] rounded-full object-cover" />
    );
  }
  return <span aria-hidden="true" className="flex h-[30px] w-[30px] items-center justify-center rounded-full border border-terracotta bg-paper text-sm font-semibold text-terracotta">{(user.displayName || user.email || "U").charAt(0).toUpperCase()}</span>;
}

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const profileId = useId();
  const mobileId = useId();

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    }, (error) => {
      console.error("Could not read authentication state:", error);
      setAuthReady(true);
    });
  }, []);

  useEffect(() => {
    function onOutside(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      if (!accountRef.current?.contains(event.target)) setProfileOpen(false);
      if (!navRef.current?.contains(event.target)) setMobileOpen(false);
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (profileOpen) {
        setProfileOpen(false);
        accountButton.current?.focus();
      } else if (mobileOpen) {
        setMobileOpen(false);
        mobileButton.current?.focus();
      }
    }
    function onResize() {
      if (window.matchMedia("(min-width: 1024px)").matches) setMobileOpen(false);
      else setProfileOpen(false);
    }
    document.addEventListener("pointerdown", onOutside);
    document.addEventListener("keydown", onEscape);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      document.removeEventListener("keydown", onEscape);
      window.removeEventListener("resize", onResize);
    };
  }, [profileOpen, mobileOpen]);

  function closeMenus() {
    setMobileOpen(false);
    setProfileOpen(false);
  }

  function openContribute() {
    closeMenus();
    window.dispatchEvent(new Event("elevate:open-contribute"));
  }

  async function handleSignOut() {
    setSigningOut(true);
    setSignOutError("");
    try {
      await signOutStudent();
      closeMenus();
      if (profileOpen) accountButton.current?.focus();
      else if (mobileOpen) mobileButton.current?.focus();
    } catch (error) {
      console.error("Could not sign out:", error);
      setSignOutError("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  function isActive(href: string) {
    return pathname === href || (href !== "/" && pathname?.startsWith(`${href}/`));
  }

  function accountContent() {
    return (
      <>
        {!authReady ? <p className="px-3 py-3 text-sm text-graphite" role="status">Checking account…</p> : user ? (
          <>
            <div className="mb-1 flex items-center gap-3 border-b border-pencil px-3 py-3">
              <Avatar user={user} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.displayName || "ELEVIT Student"}</p>
                <p className="truncate text-xs text-graphite">{user.email}</p>
              </div>
            </div>
            <Link href="/dashboard" onClick={closeMenus} className={menuLink}>My Dashboard <ArrowUpRight size={16} aria-hidden="true" /></Link>
            <button type="button" onClick={handleSignOut} disabled={signingOut} className={`${menuLink} disabled:opacity-50`}>
              {signingOut ? "Signing out…" : "Sign Out"}<LogOut size={16} aria-hidden="true" />
            </button>
            {signOutError && <p role="alert" className="px-3 py-2 text-xs text-terracotta">{signOutError}</p>}
          </>
        ) : (
          <Link href="/login" onClick={closeMenus} className={menuLink}>Sign In <ArrowUpRight size={16} aria-hidden="true" /></Link>
        )}
        <button type="button" onClick={openContribute} className={`${menuLink} border-t border-pencil`}>Contribute <ArrowUpRight size={16} aria-hidden="true" /></button>
      </>
    );
  }

  return (
    <nav ref={navRef} aria-label="Main navigation" className="fixed inset-x-0 top-0 z-[50] border-b border-pencil bg-paper text-ink">
      <div className="mx-auto grid h-[76px] max-w-[1440px] grid-cols-[1fr_auto] items-center px-5 sm:px-10 lg:grid-cols-[1fr_auto_1fr] lg:px-16">
        <Link href="/" aria-label="ELEVIT home" onClick={closeMenus} className={`inline-flex min-h-11 w-fit items-center text-[28px] font-extrabold leading-none tracking-[-0.06em] text-terracotta sm:text-[32px] ${focus}`}>
          ELEVIT.
        </Link>

        <div className="hidden items-center gap-7 lg:flex xl:gap-9" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
          {navLinks.map(({ label, href }) => (
            <Link key={href} href={href} onClick={closeMenus} aria-current={isActive(href) ? "page" : undefined} className={`group relative inline-flex min-h-11 items-center whitespace-nowrap text-[17px] font-medium transition-colors hover:text-terracotta ${isActive(href) ? "text-terracotta" : "text-ink"} ${focus}`}>
              {label}
              <span aria-hidden="true" className={`absolute inset-x-0 bottom-1 h-px origin-left bg-desk-accent-fill motion-safe:transition-transform motion-safe:duration-200 ${isActive(href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"}`} />
            </Link>
          ))}
        </div>

        <div className="flex items-center justify-end gap-1 sm:gap-2">
          <StudyLamp variant="compact" />
          <Link href="/study-timer" aria-label="Study Timer" title="Study Timer" aria-current={isActive("/study-timer") ? "page" : undefined} onClick={closeMenus} className={`${iconButton} ${isActive("/study-timer") ? "!text-terracotta" : ""}`}>
            <Timer size={25} strokeWidth={1.8} aria-hidden="true" />
          </Link>

          <div ref={accountRef} className="relative hidden lg:block">
            <button ref={accountButton} type="button" onClick={() => { setProfileOpen(!profileOpen); setMobileOpen(false); }} aria-label="Account" title="Account" aria-expanded={profileOpen} aria-controls={profileId} className={iconButton}>
              <Avatar user={user} />
            </button>
            <div id={profileId} hidden={!profileOpen} className="absolute right-0 top-[calc(100%+12px)] w-72 max-w-[calc(100vw-2rem)] border border-pencil bg-paper p-2 shadow-lg">
              {accountContent()}
            </div>
          </div>

          <button ref={mobileButton} type="button" aria-label={mobileOpen ? "Close navigation" : "Open navigation"} aria-expanded={mobileOpen} aria-controls={mobileId} onClick={() => { setMobileOpen(!mobileOpen); setProfileOpen(false); }} className={`${iconButton} lg:hidden`}>
            {mobileOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id={mobileId} hidden={!mobileOpen} className="max-h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain border-t border-pencil bg-paper px-5 pb-5 pt-2 sm:px-10 lg:hidden">
        {[{ label: "Home", href: "/" }, ...navLinks].map(({ label, href }) => (
          <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} onClick={closeMenus} className={`group flex min-h-14 items-center justify-between border-b border-pencil py-3 text-xl hover:text-terracotta ${isActive(href) ? "text-terracotta" : "text-ink"} ${focus}`} style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            {label}<ArrowUpRight size={18} aria-hidden="true" className="text-terracotta motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
          </Link>
        ))}
        <div className="mt-4 border border-pencil p-2">
          {accountContent()}
        </div>
      </div>
    </nav>
  );
}
