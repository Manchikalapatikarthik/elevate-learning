import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { WEEK } from "./model";
import css from "./clans.module.css";

export function formatSavedTime(minutes: number) {
  const seconds = Math.round(minutes * 60);
  return Math.floor(seconds / 3600) + "h " + Math.floor(seconds / 60) % 60 + "m " + seconds % 60 + "s";
}

export default function SavedWeek({ uid, start, name }: {
  uid: string | null; start: number; name: string;
}) {
  const [result, setResult] = useState("Loading sessions…");
  useEffect(() => {
    if (!uid) return;
    let active = true;
    const sessions = query(collection(db,"users",uid,"studySessions"),
      where("completedAt",">=",new Date(start)),
      where("completedAt","<",new Date(start + WEEK)));
    return subscribe();

    function subscribe() {
      const stop = onSnapshot(sessions, snapshot => {
        if (!active || auth.currentUser?.uid !== uid) return;
        let minutes = 0;
        let count = 0;
        snapshot.forEach(item => {
          const value = item.data().durationMinutes;
          if (typeof value === "number" && Number.isFinite(value) && value > 0) {
            minutes += value;
            count++;
          }
        });
        setResult(formatSavedTime(minutes) + " · " + count + (count === 1 ? " session" : " sessions"));
      }, () => {
        if (active) setResult("Could not load saved sessions. Check your connection or sign in again.");
      });
      return () => { active = false; stop(); };
    }
  }, [uid,start]);
  return <section className={css.saved}>
    <div><small>PERSONAL TIMER · CURRENT WEEK (IST)</small>
      <strong>{uid ? name : "Your saved sessions"}</strong>
    </div>
    {uid ? <div><strong>{result}</strong><small>All saved sessions · before clan limits</small></div>
      : <Link className={css.link} href="/login">Sign in to see your time ↗</Link>}
  </section>;
}
