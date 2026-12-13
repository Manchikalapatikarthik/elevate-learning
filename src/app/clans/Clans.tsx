"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { BookOpen, Crown, Orbit, Plane, Zap } from "lucide-react";
import { auth } from "../../firebase";
import { projected, gap, duration, WEEK, type Data } from "./model";
import { Activity, Podium, ClanTag } from "./Highlights";
import { useStudying } from "./Presence";
import League from "./League";
import { league, type Career } from "./model";
import Championship from "./Championship";
import Members from "./Members";
import SavedWeek from "./SavedWeek";
import css from "./clans.module.css";

const links = {dashboard:"Dashboard","my-clan":"My clan",leaderboard:"Leaderboard",
  championship:"Championship",discover:"Discover",create:"Create clan"};
type View = keyof typeof links;
const badges = ["Lightning","Book","Orbit","Flight"];
const date = (t:number) => new Date(t).toLocaleDateString("en-GB",{
  timeZone:"Asia/Kolkata", day:"numeric",month:"short",year:"numeric"
});

const modes = {open:"Open",request:"Request only",closed:"Closed"};
function Access({value="open"}:{value?:keyof typeof modes}) {
  return <fieldset><legend>Who can join?</legend>
    <div className={css.actions+" "+css.choices}>
      {Object.entries(modes).map(([key,label])=><label key={key}>
        <input type="radio" name="access" value={key} defaultChecked={key===value}/>{label}
      </label>)}
    </div>
    <p>Open allows instant joining. Request only requires approval. Closed keeps the clan visible and blocks new joins.</p>
  </fieldset>;
}

function Shield({index}:{index:number}) {
  const Icon = [Zap,BookOpen,Orbit,Plane][index] || Zap;
  return <span aria-hidden="true" className={css.shield}
    style={{background:["#ac493a","#425877","#426650","#765582"][index]}}>
    <Icon size="51%" strokeWidth={1.7}/>
  </span>;
}

function Countdown({start}:{start:number}) {
  const [clock,set] = useState("…");
  useEffect(() => {
    function update() {
      const left = Math.max(0,Math.ceil((start + WEEK - Date.now())/1000));
      set(Math.floor(left/86400)+"d "+[left/3600,left/60,left].map((n,i) =>
        String(Math.floor(n) % (i ? 60 : 24)).padStart(2,"0")).join(":"));
    }
    update();
    const id = setInterval(update,1000);
    return () => clearInterval(id);
  },[start]);
  return <div><small>WEEK OF {date(start)} · IST</small><b>{clock}</b></div>;
}

export default function Clans({view}:{view:View}) {
  const [user,setUser] = useState<User|null>();
  useEffect(() => onAuthStateChanged(auth,setUser,()=>setUser(null)),[]);
  if (process.env.NODE_ENV !== "development") return <main className={css.root}>Study Clans is in testing.</main>;
  if (user === undefined) return <main className={css.root}>Checking sign-in…</main>;
  if (!user) return <main className={css.root}><h1>Study <em>Clans</em></h1>
    <p>Sign in to create or join a study team.</p><Link className={css.primary} href="/login">Sign in ↗</Link></main>;
  return <Workspace key={user.uid+view} user={user} view={view}/>;
}

function Workspace({user,view}:{user:User;view:View}) {
  const [data,set] = useState<Data|null>(null);
  const scoresView = view==="dashboard" || view==="my-clan" || view==="leaderboard";
  const [live,showLive] = useState(scoresView);
  const [age,ageTo] = useState(0);
  const received = useRef(0);
  useEffect(()=>{
    if (!live) return;
    const timer=setInterval(()=>{
      if (!document.hidden) ageTo(Math.floor((performance.now()-received.current)/1000));
    },1000);
    return ()=>clearInterval(timer);
  },[live]);
  const [message,report] = useState("");
  const [busy,lock] = useState(false);
  const [query,search] = useState("");
  const [emblem,choose] = useState(0);
  const router = useRouter();
  const careerCache = useRef<{start:number;rows:Career[]}|null>(null);
  const version = useRef(0);
  const mutating = useRef(false);
  const run = useCallback(async (action="read",fields:Record<string,unknown>={}) => {
    if (mutating.current) return;
    const current = ++version.current;
    const change = action !== "read";
    if (change) {mutating.current=true;lock(true);}
    let saved = false;
    try {
      const token = await user.getIdToken();
      async function request(body:object) {
        if (user.uid !== auth.currentUser?.uid) throw new Error("Account changed. Refresh.");
        const res = await fetch("/api/clans",{method:"POST",cache:"no-store",
          headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},body:JSON.stringify(body)});
        const json = await res.json().catch(()=>{throw new Error("Clan API error "+res.status+". Check the development terminal.");});
        if (!res.ok) throw new Error(json.error || "Request failed.");
        return json;
      }
      if (change) {
        await request({...fields,action});
        saved = true;
      }
      const latest:Data & {careers?:Career[]} = await request({action:"read",careerWeek:careerCache.current?.start,history:view==="championship",preview:scoresView});
      if (version.current !== current) return;
      if (latest.careers) careerCache.current={start:latest.start,rows:latest.careers};
      const records=new Map(careerCache.current?.rows.map(r=>[r.id,r] as const));
      latest.board=latest.board.map(c=>({...c,career:records.get(c.id)}));
      if (latest.mine) latest.mine.career=records.get(latest.mine.id);
      received.current=performance.now();
      ageTo(0);
      set(latest);
      report(saved ? "Changes saved." : "");
      if (action==="create" || action==="join") router.push("/clans/my-clan");
    } catch (err) {
      if (version.current === current) report(saved ? "Saved. Refresh to reload." :
        err instanceof Error ? err.message : "Please refresh.");
    } finally {
      if (change) {mutating.current=false;lock(false);}
    }
  },[user,view,router,scoresView]);
  useEffect(() => {
    const refresh = () => { if (!document.hidden) void run(); };
    const init = setTimeout(refresh,0);
    const interval = setInterval(refresh,live?15000:60000);
    window.addEventListener("elevit:presence",refresh);
    document.addEventListener("visibilitychange",refresh);
    window.addEventListener("focus",refresh);
    return () => {
      version.current++;
      clearTimeout(init); clearInterval(interval);
      window.removeEventListener("focus",refresh);
      window.removeEventListener("elevit:presence",refresh);
      document.removeEventListener("visibilitychange",refresh);
    };
  },[run,live]);

  const weekStart = data?.start;
  useEffect(()=>{
    if (weekStart===undefined) return;
    const delay=Math.max(0,weekStart+WEEK-Date.now())+500;
    const reset=window.setTimeout(()=>{ if (!document.hidden) void run(); },delay);
    return ()=>window.clearTimeout(reset);
  },[weekStart,run]);

  const studying = useStudying(user.uid, view==="dashboard" || view==="my-clan" ? data?.mine?.id : undefined);
  const reload = <button disabled={busy} onClick={()=>run()}>Refresh</button>;
  if (!data) return <main className={css.root}><p role="status">{message || "Loading shared clans…"}</p>{reload}</main>;
  const {board,mine,start,history} = live ? projected(data,age) : data;
  const waiting = board.find(c=>c.requestId);
  const personalLive = mine?.members.find(m=>m.id===mine.me)?.pending ?? 0;
  const winners = history.filter(w=>w.start===start-WEEK);
  const crown = (id:string) => winners.some(w=>w.id===id) && <Crown className={css.crown} aria-label="Last week’s champion"/>;
  const places = new Map<number,number>();
  board.forEach((team,index)=>{ if (!places.has(team.seconds)) places.set(team.seconds,index+1); });
  const rank = (seconds:number) => places.get(seconds) ?? 1;
  const activeMembers = mine?.members.filter(m=>studying?.includes(m.id)) ?? [];
  const personal = mine?.members.find(m=>m.id===mine.me)?.seconds ?? 0;
  const standings = <section className={css.card}>
    <h2>Weekly standings</h2><p>{live && age<=30?"Live estimates":"Saved time"} · ties share a rank</p>
    {!board.length && <p>Start the first clan to enter the standings.</p>}
    {board.slice(0,view==="dashboard"?5:undefined).map(c=>
      <div className={css.row} key={c.id} data-mine={c.id===mine?.id}>
        <b>#{rank(c.seconds)}</b><Shield index={c.emblem}/>
        <div><strong>{c.name} {crown(c.id)}</strong><small>{league(c.career?.trophies ?? 0).tier.name} · {c.size}/50 {c.id===mine?.id && " · Yours"}</small></div>
        <div className={css.timeCell}><b>{duration(c.seconds)}</b>
          {!!c.pending && <small>incl. +{duration(c.pending)} live</small>}
        </div>
      </div>)}
    {view==="dashboard" && <Link className={css.link} href="/clans/leaderboard">Full leaderboard ↗</Link>}
  </section>;
  const profile = mine ? <section className={css.card}>
    <div className={css.hero}><Shield index={mine.emblem}/><div>
      <small>{mine.me===mine.owner?"OWNER":mine.members.find(m=>m.id===mine.me)?.coLeader?"CO-LEADER":"MEMBER"} · #{rank(mine.seconds)}</small>
      <h2>{mine.name} {crown(mine.id)}</h2><p>{mine.about}</p>
    </div></div>
    <League record={mine.career} saved={data.mine?.seconds ?? 0}/>
    <div className={css.now} aria-live="polite">
      {studying===null ? "Study status unavailable" : activeMembers.length ?
        <><strong className={css.online}>{activeMembers.length} studying now</strong>
        <span>{activeMembers.slice(0,3).map(m=>m.id===mine.me?"You":m.name).join(", ")}
          {activeMembers.length>3 && " +"+(activeMembers.length-3)+" more"}</span></>
        : "No one is sharing an active timer"}
    </div>
    <div className={css.stats}>
      <div><small>Members</small><b>{mine.size}/50</b></div>
      <div><small>Clan focus</small><b>{duration(mine.seconds)}</b>
        {!!mine.pending && <small>+{duration(mine.pending)} live</small>}</div>
      <div><small>{personalLive ? "Your estimate" : "Your credit"}</small><b>{duration(personal)}</b>
        {!!personalLive && <small>+{duration(personalLive)} live</small>}</div>
    </div>
    <div className={css.gap}>{gap(board,mine)}</div>
    {mine.goal>0 && <label>{mine.pending?"Estimated target progress":"Weekly target"} · {mine.goal}h · {mine.seconds>=mine.goal*3600?"Reached":Math.floor(mine.seconds/(mine.goal*36))+"%"}
      <progress value={Math.min(mine.seconds,mine.goal*3600)} max={mine.goal*3600}/></label>}
    <label>Your share · {mine.seconds?(100*personal/mine.seconds).toFixed(1):0}%
      <progress value={personal} max={mine.seconds||1}/></label>
    <div className={css.actions}><Link href="/study-timer" className={css.primary}>Open timer ↗</Link>
      {view==="dashboard" && <Link className={css.link} href="/clans/my-clan">Manage clan ↗</Link>}</div>
    {view==="my-clan" && <>
      <ClanTag id={mine.id}/>
      {mine.owner===mine.me && <details className={css.danger}>
        <summary>Clan settings</summary>
        <form key={JSON.stringify([mine.id,mine.goal,mine.about,mine.emblem,mine.access])} onSubmit={event=>{
          event.preventDefault();
          const form=new FormData(event.currentTarget);
          run("settings",{access:form.get("access"),id:mine.id,goal:Number(form.get("goal")),about:form.get("about"),emblem:Number(form.get("emblem"))});
        }}>
          <label>Weekly target in hours (0 to disable)
            <input name="goal" type="number" min={0} max={2800} step={1} defaultValue={mine.goal} required/></label>
          <Access value={mine.access}/>
          <label>Clan description<input name="about" defaultValue={mine.about} maxLength={120}/></label>
          <fieldset><legend>Clan shield</legend><div className={css.choices}>
            {badges.map((badge,i)=><label key={badge}>
              <input type="radio" name="emblem" value={i} defaultChecked={i===mine.emblem} aria-label={badge}/>
              <Shield index={i}/></label>)}
          </div></fieldset>
          <button className={css.primary} disabled={busy}>Save clan settings</button>
        </form>
      </details>}
    </>}
    <p>Up to 8 hours per day after joining. Save sessions before midnight Sunday IST. Earlier time stays with the clan when a member leaves.</p>
  </section> : <section className={css.card}><h2>Find your study team</h2>
    <p>Up to 50 members from any college. Joining or creating shares your display name and weekly contribution with teammates.</p>
    <div className={css.actions}><Link className={css.primary} href="/clans/discover">Discover clans</Link>
      <Link className={css.link} href="/clans/create">Create clan ↗</Link></div></section>;
  const term=query.toLowerCase().trim();
  const results = board.filter(c=> c.id.startsWith(term.replace(/^#/,"")) ||
    (c.name+" "+c.about).toLowerCase().includes(term));
  return <main className={css.root} data-view={view}>
    <header><div><small>ELEVIT / {user.displayName || "Student"}</small><h1>Study <em>Clans</em></h1></div>
      <Countdown start={start}/></header>
    <nav aria-label="Study Clans">{Object.entries(links).map(([slug,title])=>
      <Link key={slug} href={slug==="dashboard"?"/clans":"/clans/"+slug} aria-current={slug===view?"page":undefined}>{title}{slug==="my-clan" && !!mine?.requests.length && " ("+mine.requests.length+")"}</Link>)}</nav>
    <div role="status">{busy?"Saving…":message}</div>
    {waiting && !mine && <section className={css.membership}>
      <span>Request pending with <strong>{waiting.name}</strong>. Cancel before applying elsewhere or creating a clan.</span>
      <button disabled={busy} onClick={()=>run("cancel",{id:waiting.id,target:waiting.requestId})}>Cancel request</button>
    </section>}
    {scoresView && <section className={css.scoreMode} aria-label="Ranking mode">
      <div role="group" aria-label="Display totals">
        <button aria-pressed={live} onClick={()=>showLive(true)}>Live</button>
        <button aria-pressed={!live} onClick={()=>showLive(false)}>Saved</button>
      </div>
      <span>{!live ? "Only saved credit counts toward the weekly crown." :
        age>30 ? "Live updates delayed. Showing the last saved totals." :
        "Includes active shared timers. Unsaved estimates disappear on pause. Only saved time wins the crown."}</span>
    </section>}
    {view==="dashboard" && <><SavedWeek key={start} uid={user.uid} name={user.displayName||"Student"} start={start}/>
      {winners.length>0 && <Link className={css.ribbon} href="/clans/championship"><Crown className={css.crown}/>
        <span>Last week’s champions · <strong>{winners.map(w=>w.name).join(" & ")}</strong></span></Link>}
      <div className={css.grid}>{profile}{standings}</div>
      {data.mine && <Activity team={data.mine} start={start}/>}</>}
    {view==="my-clan" && <div className={css.grid}>{profile}
      {mine && <Members studying={studying} key={mine.me} team={mine} run={run} busy={busy}/>}</div>}
    {view==="leaderboard" && <><Podium board={board}/>{standings}</>}
    {view==="championship" && <Championship data={data}/>}
    {mine && (view==="discover"||view==="create") && <section className={css.membership}>
      <span>{mine.owner===mine.me ? <>You own <strong>{mine.name}</strong>. {mine.size===1
        ? "You’re the only member. Invite someone to take ownership or delete the clan before switching."
        : "Transfer ownership or delete the clan before switching."}</>
        : <>You’re in <strong>{mine.name}</strong>. Leave this clan before joining another.</>}</span>
      <Link href="/clans/my-clan" className={css.link}>Manage membership ↗</Link>
    </section>}
    {view==="discover" && <>
      <div className={css.find}>
        <label htmlFor="clan-search">Find a clan</label>
        <input id="clan-search" type="search" placeholder="Name, clan tag or study goal" value={query} onChange={e=>search(e.target.value)}/>
        <small aria-live="polite">{results.length} {results.length===1?"clan":"clans"}</small>
      </div>
      {!results.length && <p>No matches. Try another name or tag.</p>}
      <div className={css.grid}>{results.map(c=><section key={c.id}
        className={css.result} data-own={mine?.id===c.id}>
        <div className={css.hero}><Shield index={c.emblem}/><div>
          <small>#{c.id.slice(0,8)} · {c.size}/50 MEMBERS · {modes[c.access ?? "open"]}</small>
          <h2>{c.name} {crown(c.id)}</h2>
          {c.about && <p>{c.about}</p>}
        </div></div>
        <div className={css.resultFoot}>
          <div><small>THIS WEEK · RANK #{rank(c.seconds)}</small><strong>{duration(c.seconds)}</strong></div>
          {mine?.id===c.id ? <Link className={css.link} href="/clans/my-clan">Your clan ↗</Link>
            : c.requestId ? <small>REQUEST SENT</small>
            : c.access==="closed" ? <small>JOINING CLOSED</small>
            : c.size>=50 ? <small>FULL</small>
            : mine || waiting ? <small>{50-c.size} {c.size===49?"spot":"spots"} open</small>
            : c.access==="request" ? <button disabled={busy} className={css.primary} onClick={()=>{
              if (confirm("Share your display name with the leaders of "+c.name+"? Approval adds you to the clan and shares your name and contribution with members.")) run("request",{id:c.id,name:c.name});
            }}>Request to join</button>
            : <button className={css.primary} disabled={busy} onClick={()=>{
              if (confirm("Join "+c.name+" and share your display name and contribution with members?")) run("join",{id:c.id,name:c.name});
            }}>Join clan</button>}
        </div>
      </section>)}</div></>}
    {view==="create" && !mine && !waiting && <form className={css.card} onSubmit={e=>{
      e.preventDefault();
      const form = new FormData(e.currentTarget);
      run("create",{access:form.get("access"),name:form.get("name"),about:form.get("about"),emblem});
    }}>
      <h2>Start a clan</h2><p>All signed-in testers can see the name and goals. Members see your name and contribution.</p>
      <label>Clan name<input name="name" minLength={3} maxLength={32} required/></label>
      <Access/>
      <label>Study goals<input name="about" maxLength={120}/></label>
      <fieldset><legend>Choose your shield</legend><div className={css.actions}>
        {badges.map((name,i)=><button type="button" aria-pressed={emblem===i} aria-label={name} key={name} onClick={()=>choose(i)}><Shield index={i}/></button>)}
      </div></fieldset><button className={css.primary} disabled={busy}>Create clan</button>
    </form>}
    <aside>Firebase test · Refreshes every {live?"15 seconds":"minute"} while visible {reload}</aside>
  </main>;
}
