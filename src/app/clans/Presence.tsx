"use client";

import { useEffect, useState } from "react";
import { auth } from "../../firebase";

type Result = { ids?:string[]; member?:string; expires?:number; error?:string };

async function presence(uid:string, action:string, fields:Record<string,string>={}):Promise<Result> {
  const user = auth.currentUser;
  if (!user || user.uid!==uid) throw new Error("Account changed");
  const token = await user.getIdToken();
  if (auth.currentUser?.uid!==uid) throw new Error("Account changed");
  const res = await fetch("/api/clans",{
    method:"POST",cache:"no-store",keepalive:action==="stop",
    headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:JSON.stringify({action,...fields}),signal:AbortSignal.timeout(10000)
  });
  if (!res.ok) throw new Error("Clan status failed (HTTP "+res.status+").");
  return res.json();
}

// Each mounted timer has its own short lease. Ending one tab leaves other tabs alone.
export function useStudyPresence({uid,active}:{uid:string;active:boolean}) {
  const [enabled,enable] = useState(false);
  const [status,setStatus] = useState("");
  useEffect(()=>{
    if (!enabled || !active || process.env.NODE_ENV!=="development") return;
    const tab=crypto.randomUUID();
    const refresh = () => window.dispatchEvent(new Event("elevit:presence"));
    let member="";
    let ended=false;
    let pending=false;
    let hidden=false;
    function stop() {
      if (member) void presence(uid,"stop",{tab,member}).then(refresh).catch(()=>{ /* Expires automatically. */ });
    }
    async function beat() {
      if (ended || pending || hidden) return;
      pending=true;
      try {
        const result=await presence(uid,"pulse",{tab,member,live:"yes"});
        if (!result.member) {
          if (!ended) setStatus("No active membership. Open My clan to check your team.");
          return;
        }
        const firstPulse = !member;
        member=result.member;
        if (ended || hidden) stop();
        else {
          setStatus("Sharing · live time is provisional");
          if (firstPulse) refresh();
        }
      } catch (err) {
        if (!ended) setStatus(err instanceof Error ? err.message : "Waiting for connection");
      } finally { pending=false; }
    }
    function hide(){hidden=true;stop();}
    function show(){hidden=false;void beat();}
    const first=setTimeout(beat,0);
    const interval=setInterval(beat,30000);
    window.addEventListener("pagehide",hide);
    window.addEventListener("pageshow",show);
    return ()=>{
      ended=true;
      clearTimeout(first);
      clearInterval(interval);
      window.removeEventListener("pagehide",hide);
      window.removeEventListener("pageshow",show);
      stop();
    };
  },[uid,enabled,active]);
  if (process.env.NODE_ENV!=="development") return null;
  return <div className="my-2 max-w-xs border-t border-pencil pt-2 text-sm text-ink">
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <input type="checkbox" checked={enabled} onChange={e=>{enable(e.target.checked);setStatus("");}}/>
      Share status with my clan and include my time in live rankings
    </label>
    {enabled ? <p role="status" className="mt-1 text-xs">
      {active ? status || "Connecting…" : "Ready · visible only while your focus timer runs."}
    </p> : <p className="mt-1 text-xs text-graphite">Private · sharing is off</p>}
  </div>;
}

export function useStudying(uid:string, team:string|undefined) {
  const [state,set] = useState<{team:string;ids:string[]}|null>(null);
  useEffect(()=>{
    if (!team) return;
    let ended=false;
    let pending=false;
    let queued=false;
    function instant() {
      if (pending) queued=true;
      else void check();
    }
    async function check() {
      if (!team || ended || pending || document.hidden) return;
      pending=true;
      try {
        const response=await presence(uid,"watch",{team});
        if (!ended) set(response.ids ? {team,ids:response.ids}:null);
      } catch {
        if (!ended) set(null);
      } finally {
        pending=false;
        if (queued && !ended) {queued=false;void check();}
      }
    }
    const first=setTimeout(check,0);
    const interval=setInterval(check,15000);
    document.addEventListener("visibilitychange",check);
    window.addEventListener("focus",check);
    window.addEventListener("elevit:presence",instant);
    return ()=>{
      ended=true;
      clearTimeout(first);
      clearInterval(interval);
      document.removeEventListener("visibilitychange",check);
      window.removeEventListener("focus",check);
      window.removeEventListener("elevit:presence",instant);
    };
  },[uid,team]);
  return state && state.team===team ? state.ids : null;
}
