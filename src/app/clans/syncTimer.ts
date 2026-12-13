import type { User } from "firebase/auth";

// A failed sync never invalidates a successful personal timer save.
// The next clan page request picks up unsynced records in this week.
export async function syncTimer(user:User) {
  if (process.env.NODE_ENV !== "development") return;
  try {
    const token = await user.getIdToken();
    const res = await fetch("/api/clans",{method:"POST",keepalive:true,
      headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
      body:JSON.stringify({action:"sync"})});
    if (res.ok) window.dispatchEvent(new Event("elevit:presence"));
    if (!res.ok) console.warn("Open Study Clans to retry weekly sync.");
  } catch { console.warn("Study Clans sync deferred."); }
}
