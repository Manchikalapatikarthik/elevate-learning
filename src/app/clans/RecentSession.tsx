import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";
import { auth, db } from "../../firebase";

// The sample roster has no Firebase IDs. Only read the viewer's own session.
export default function RecentSession() {
  const [text, setText] = useState("Checking your timer…");
  useEffect(() => {
    let stop: (() => void) | undefined;
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, user => {
      stop?.();
      if (!active) return;
      if (!user) {
        setText("Sign in to view your latest session.");
        return;
      }
      setText("Checking your timer…");
      const current = () => active && auth.currentUser?.uid === user.uid;
      const latest = query(collection(db, "users", user.uid, "studySessions"),
        orderBy("completedAt", "desc"), limit(1));
      stop = onSnapshot(latest, snapshot => {
        if (!current()) return;
        const session = snapshot.docs[0]?.data();
        if (!session) {
          setText("No saved sessions yet.");
          return;
        }
        const subject = session.subject;
        setText(typeof subject === "string" && subject.trim() ? subject.trim() : "General Study");
      }, () => {
        if (current()) setText("Could not load your recent session.");
      });
    }, () => {
      if (active) setText("Could not check your sign-in.");
    });
    return () => {
      active = false;
      unsubscribe();
      stop?.();
    };
  }, []);
  return <span role="status">{text}</span>;
}
