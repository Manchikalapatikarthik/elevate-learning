"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X, Mail, ArrowUpRight, FileText, Upload } from "lucide-react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase";
import { signInWithGoogle } from "../../lib/studentAuth";

const EMAIL = "elevateorbit.contribute@gmail.com";
const contributionUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(EMAIL)}&su=${encodeURIComponent("Contribution to Elevate Orbit")}`;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#AD493A]";
const primary = `flex min-h-12 w-full items-center justify-center gap-3 border border-[#AD493A] bg-[#AD493A] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#923C30] ${focus}`;

type Stage = "sign-in" | "contribute" | null;

function NotebookSketch() {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 110" className="mx-auto h-24 w-full max-w-[290px] sm:h-28" fill="none">
      <g transform="translate(105 11) rotate(-9 48 44)">
        <rect x="0" y="4" width="86" height="87" fill="#E4D9C5" stroke="#22241F" />
        <rect x="8" y="0" width="86" height="87" fill="#FFFDF5" stroke="#22241F" />
        <path d="M22 9v69" stroke="#AD493A" strokeOpacity=".45" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M15 ${15 + i * 10}H86`} stroke="#DCD8CE" />)}
        <path d="M28 15h43M28 25h31M28 35h49M28 55h39M28 65h48" stroke="#22241F" strokeWidth="1.6" strokeLinecap="round" />
        <path d="m28 45 5 4 8-9" stroke="#AD493A" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      <g transform="translate(221 13) rotate(27)">
        <rect width="7" height="72" fill="#AD493A" />
        <path d="M0 72h7l-3.5 12Z" fill="#22241F" />
      </g>
      <path d="M77 31v17M68.5 39.5h17" stroke="#AD493A" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M62 60h18M239 74h17" stroke="#6B6A61" strokeDasharray="2 4" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path d="M21.35 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h5.23a4.47 4.47 0 0 1-1.94 2.93v2.44h3.14c1.84-1.7 2.92-4.2 2.92-7.4Z" fill="#4285F4" />
      <path d="M12 21.6c2.63 0 4.84-.87 6.45-2.36l-3.14-2.44c-.87.58-1.98.93-3.31.93-2.54 0-4.7-1.72-5.47-4.03H3.29v2.52A9.74 9.74 0 0 0 12 21.6Z" fill="#34A853" />
      <path d="M6.53 13.7A5.85 5.85 0 0 1 6.22 12c0-.59.11-1.16.31-1.7V7.78H3.29A9.6 9.6 0 0 0 2.4 12c0 1.52.36 2.95.89 4.22l3.24-2.52Z" fill="#FBBC05" />
      <path d="M12 6.27c1.43 0 2.72.49 3.73 1.45l2.8-2.8C16.83 3.33 14.63 2.4 12 2.4a9.74 9.74 0 0 0-8.71 5.38l3.24 2.52C7.3 7.99 9.46 6.27 12 6.27Z" fill="#EA4335" />
    </svg>
  );
}

export default function ContributeWidget() {
  const [stage, setStage] = useState<Stage>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const authReady = useRef(false);
  const pendingOpen = useRef(false);
  const attempt = useRef(0);
  const titleId = useId();
  const descriptionId = useId();
  const reducedMotion = useReducedMotion();
  const isOpen = stage !== null;

  const openContributionFlow = useCallback(() => {
    if (!authReady.current) {
      pendingOpen.current = true;
      return;
    }
    setError("");
    setStage(auth.currentUser ? "contribute" : "sign-in");
  }, []);

  // Keep Firebase's existing auth flow; wait for its initial state before opening.
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, () => {
      authReady.current = true;
      if (pendingOpen.current) {
        pendingOpen.current = false;
        openContributionFlow();
      }
    });
    return unsubscribe;
  }, [openContributionFlow]);

  // Existing Navbar and homepage intro events are unchanged.
  useEffect(() => {
    window.addEventListener("elevate:open-contribute", openContributionFlow);
    window.addEventListener("elevate:transition-complete", openContributionFlow);
    return () => {
      window.removeEventListener("elevate:open-contribute", openContributionFlow);
      window.removeEventListener("elevate:transition-complete", openContributionFlow);
    };
  }, [openContributionFlow]);

  const closePopups = useCallback(() => {
    attempt.current += 1;
    pendingOpen.current = false;
    setStage(null);
    setError("");
  }, []);

  // Native modal: traps keyboard focus, makes the background inert and
  // restores focus on close. Lock background scrolling while it is open.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!isOpen) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = oldOverflow;
    };
  }, [isOpen]);

  // Keep focus inside the dialog when switching from sign-in to contribution.
  useEffect(() => {
    if (stage) closeRef.current?.focus();
  }, [stage]);

  const handleGoogleSignIn = async () => {
    if (signingIn) return;
    const currentAttempt = ++attempt.current;
    try {
      setSigningIn(true);
      setError("");
      await signInWithGoogle();
      if (attempt.current === currentAttempt) setStage("contribute");
    } catch (err) {
      console.error("Google sign-in error:", err);
      if (attempt.current === currentAttempt) {
        setError("Google sign-in could not be completed. Please try again.");
      }
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => { event.preventDefault(); closePopups(); }}
      onClick={(event) => { if (event.target === event.currentTarget) closePopups(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[92vw] max-w-[480px] overflow-y-auto overscroll-contain border border-[#DCD8CE] bg-[#F6F3EA] p-0 text-[#22241F] shadow-xl backdrop:bg-[#22241F]/45 backdrop:backdrop-blur-[2px]"
    >
      {stage && (
        <motion.div
          key={stage}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.24, ease: "easeOut" }}
          className="p-5 sm:p-8"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#DCD8CE] pb-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.13em] text-[#6B6A61]">A note from the Study Desk</p>
            <button ref={closeRef} type="button" onClick={closePopups} aria-label="Close contribution popup" className={`flex h-11 w-11 shrink-0 items-center justify-center text-[#22241F] hover:bg-[#E9E3D8] hover:text-[#AD493A] ${focus}`}><X size={21} aria-hidden="true" /></button>
          </div>

          <NotebookSketch />
          <h2 id={titleId} className="font-serif text-[clamp(1.7rem,5vw,2.35rem)] font-bold leading-[1.12] tracking-tight" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
            {stage === "sign-in" ? "Good notes deserve to be shared." : "Help fellow students learn."}
          </h2>
          <p id={descriptionId} className="mt-3 text-sm leading-6 text-[#6B6A61]">
            {stage === "sign-in" ? "Have handwritten notes or useful study resources? Sign in with Google to contribute to ELEVIT." : "Share notes, study material, question papers and other academic resources with the ELEVIT community."}
          </p>

          {stage === "sign-in" ? (
            <>
              <button type="button" onClick={handleGoogleSignIn} disabled={signingIn} aria-busy={signingIn} className={`mt-6 flex min-h-12 w-full items-center justify-center gap-3 border border-[#22241F] bg-[#FFFDF7] px-4 py-3 text-sm font-semibold text-[#22241F] transition-colors hover:border-[#AD493A] hover:text-[#AD493A] disabled:cursor-not-allowed disabled:opacity-60 ${focus}`}>
                {signingIn ? <><span aria-hidden="true" className="h-5 w-5 rounded-full border-2 border-[#AD493A] border-t-transparent motion-safe:animate-spin" /> Signing in…</> : <><GoogleIcon /> Continue with Google <ArrowUpRight size={16} aria-hidden="true" /></>}
              </button>
              {error && <p role="alert" className="mt-3 text-sm leading-6 text-[#AD493A]">{error}</p>}
            </>
          ) : (
            <>
              <div className="mt-5 border-t border-[#DCD8CE]">
                <div className="flex items-center gap-3 border-b border-[#DCD8CE] py-3">
                  <FileText size={22} className="shrink-0 text-[#AD493A]" aria-hidden="true" />
                  <div><p className="text-sm font-semibold">Notes &amp; Study Material</p><p className="mt-1 text-xs leading-5 text-[#6B6A61]">PDFs, handwritten notes and resources</p></div>
                </div>
                <div className="flex items-center gap-3 border-b border-[#DCD8CE] py-3">
                  <Upload size={22} className="shrink-0 text-[#AD493A]" aria-hidden="true" />
                  <div><p className="text-sm font-semibold">Question Papers</p><p className="mt-1 text-xs leading-5 text-[#6B6A61]">Previous papers and practice material</p></div>
                </div>
              </div>
              <a href={contributionUrl} target="_blank" rel="noopener noreferrer" className={`mt-5 ${primary}`}><Mail size={18} aria-hidden="true" /> Send Contribution <ArrowUpRight size={16} aria-hidden="true" /></a>
              <p className="mt-2 text-center text-xs leading-5 text-[#6B6A61]">Opens Gmail. Attach your study material before sending.</p>
              <p className="mt-2 break-all text-center text-xs text-[#6B6A61]">Signed in as {auth.currentUser?.email ?? "your Google account"}</p>
            </>
          )}

          <button type="button" onClick={closePopups} className={`mt-2 flex min-h-11 w-full items-center justify-center text-sm text-[#6B6A61] underline-offset-4 hover:text-[#22241F] hover:underline ${focus}`}>Maybe later</button>
          <p className="border-t border-[#DCD8CE] pt-3 text-center text-xs text-[#6B6A61]">Built by a student, for students.</p>
        </motion.div>
      )}
    </dialog>
  );
}
