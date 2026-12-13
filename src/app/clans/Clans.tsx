"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, Crown, Orbit, Plane, Zap, ArrowUpRight } from "lucide-react";
import { type State, seed, tick, WEEK, ranking, credit, simulate, move, createClan, ownerId } from "./model";
import Members from "./Members";
import css from "./clans.module.css";

const links = {
  dashboard: "Dashboard", "my-clan": "My clan", leaderboard: "Leaderboard",
  championship: "Championship", discover: "Discover", create: "Create clan"
};
const key = "elevit:clans:preview:1";
const duration = (m: number) => Math.floor(m/60) + "h " + m%60 + "m";
const date = (t: number) => new Date(t).toLocaleDateString("en-GB", {
  timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric"
});
const badges = ["Lightning", "Book", "Orbit", "Flight"];

function Shield({ index }: { index: number }) {
  const Icon = [Zap, BookOpen, Orbit, Plane][index];
  return <span aria-hidden="true" className={css.shield}
    style={{ background: ["#ac493a","#425877","#426650","#765582"][index] }}>
    <Icon size="51%" strokeWidth={1.7} />
  </span>;
}

export default function Clans({ view }: { view: keyof typeof links }) {
  const router = useRouter();
  const [state, setState] = useState<State | null>(null);
  const [now, setNow] = useState(0);
  const [query, search] = useState("");
  const [message, report] = useState("");
  const [emblem, choose] = useState(0);
  const [blocked, warn] = useState(false);

  useEffect(() => {
    function refresh() {
      const time = Date.now();
      setNow(time);
      try {
        const raw = localStorage.getItem(key);
        const data = tick(raw ? JSON.parse(raw) : seed(time), time);
        if (JSON.stringify(data) !== raw) localStorage.setItem(key, JSON.stringify(data));
        setState(data);
      } catch { warn(true); }
    }
    const initial = window.setTimeout(refresh, 0);
    const interval = window.setInterval(refresh, 1000);
    window.addEventListener("storage", refresh);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  function save(next: State, notice: string, redirect = false) {
    try {
      const raw = localStorage.getItem(key);
      if (raw && raw !== JSON.stringify(state)) {
        setState(tick(JSON.parse(raw),Date.now()));
        report("Clan data changed. Review the current details and try again.");
        return;
      }
      localStorage.setItem(key, JSON.stringify(next));
      setState(next);
      report(notice);
      if (redirect) router.push("/clans/my-clan");
    } catch { warn(true); }
  }

  if (blocked) return <main className={css.root}>Allow local storage for this demo and refresh the page.</main>;
  if (!state) return <main className={css.root}>Opening Study Clans…</main>;
  const s = state;
  const mine = s.clans[s.mine];
  const owner = ownerId(s) === 0;
  const board = ranking(s);
  const rank = mine ? board.filter(c => c.minutes > mine.minutes).length + 1 : 0;
  const seconds = Math.max(0, Math.floor((s.start + WEEK - now - s.advance)/1000));
  const remaining = Math.floor(seconds/86400) + "d " +
    [seconds/3600, seconds/60, seconds].map((n,i) => String(Math.floor(n) % (i ? 60 : 24)).padStart(2,"0")).join(":");
  const champions = s.history.filter(h => h.start === s.start - WEEK);
  const results = s.clans.map((c,id) => ({...c,id})).filter(c =>
    (c.name+" "+c.about).toLowerCase().includes(query.trim().toLowerCase()));

  const standings = <section className={css.card}>
    <h2>Weekly standings</h2>
    <p>Total tracked focus time · ties share a rank</p>
    {board.slice(0, view === "dashboard" ? 4 : undefined).map(c =>
      <div key={c.id} className={css.row} data-mine={c.id === s.mine}>
        <b>#{1 + board.filter(x => x.minutes > c.minutes).length}</b>
        <Shield index={c.emblem} />
        <div><strong>{c.name} {champions.some(h => !h.retired && h.name === c.name) && <Crown className={css.crown} aria-label="Champion" />}</strong>
          <small>{c.members}/50 members {c.id === s.mine && " · Yours"}</small></div>
        <b>{duration(c.minutes)}</b>
      </div>)}
    {view === "dashboard" && <Link className={css.link} href="/clans/leaderboard">Full leaderboard ↗</Link>}
  </section>;

  const profile = !mine ? <section className={css.card}>
    <h2>Find your next clan</h2>
    <p>You currently have no clan. Join a team or start one with your classmates.</p>
    <div className={css.actions}>
      <Link className={css.primary} href="/clans/discover">Discover clans</Link>
      <Link className={css.link} href="/clans/create">Create clan ↗</Link>
    </div>
  </section> : <section className={css.card}>
    <div className={css.hero}><Shield index={mine.emblem} />
      <div><small>{owner ? "OWNER" : "MEMBER"} · #{rank}</small><h2>{mine.name}</h2><p>{mine.about}</p></div>
    </div>
    <div className={css.stats}>
      <div><small>Members</small><b>{mine.members}/50</b></div>
      <div><small>Clan focus</small><b>{duration(mine.minutes)}</b></div>
      <div><small>Your time</small><b>{duration(s.personal)}</b></div>
    </div>
    <label>Your share of this week’s time · {mine.minutes ? (100*s.personal/mine.minutes).toFixed(1) : 0}%
      <progress value={s.personal} max={mine.minutes || 1} />
    </label>
    <div className={css.actions}>
      <Link href="/study-timer" className={css.primary}>Open timer <ArrowUpRight size={17} /></Link>
      <button disabled={s.today >= 480} onClick={() => {
        const current = tick(s, Date.now());
        const next = credit(current);
        save(next, "Added " + (next.today-current.today) + " demo minutes to " + mine.name + ".");
      }}>Simulate {Math.min(25,480-s.today)} min</button>
    </div>
    <p>Demo credit today · {s.today}/480 min. Real timer sessions are separate.</p>
  </section>;

  return <main className={css.root}>
    <header><div><small> ELEVIT &nbsp; / &nbsp; LOCAL DEMO {s.advance > 0 && " · SIMULATED WEEK"}</small><h1>Study <em>Clans</em></h1></div>
      <div><small>WEEK OF {date(s.start).toUpperCase()} · IST</small><b>{remaining}</b></div>
    </header>
    <nav aria-label="Study Clans">{Object.entries(links).map(([slug,title]) =>
      <Link key={slug} href={slug === "dashboard" ? "/clans" : "/clans/"+slug}
        aria-current={slug === view ? "page" : undefined}>{title}</Link>)}</nav>
    <div role="status">{message}</div>
    {view === "dashboard" && <div className={css.grid}>{profile}{standings}</div>}
    {view === "leaderboard" && standings}
    {view === "my-clan" && <div className={css.grid}>{profile}
      {mine && <Members key={mine.name} state={s} save={save} duration={duration} />}
    </div>}
    {owner && (view === "discover" || view === "create") &&
      <section className={css.manage}>
        <strong>You own {mine.name}.</strong>
        <p>Transfer ownership to a teammate before joining or creating another clan.</p>
        <Link className={css.link} href="/clans/my-clan">Manage members ↗</Link>
      </section>}
    {view === "discover" && <>
      <label>Find a clan<input type="search" value={query} onChange={e => search(e.target.value)} placeholder="Name or study interest" /></label>
      <p>Open to students from any college. Switching leaves earned minutes with your old clan.</p>
      <div className={css.grid}>{results.map(c =>
        <section key={c.id} className={css.card}>
          <div className={css.hero}><Shield index={c.emblem}/><div>
            <small>{c.members}/50 MEMBERS</small><h2>{c.name}</h2><p>{c.about}</p></div></div>
          <button disabled={owner || s.mine === c.id || c.members >= 50} onClick={() => {
            if (confirm((mine ? "Leave " + mine.name + " and join " : "Join ") + c.name + "?")) save(move(s,c.id),"",true);
          }}>{s.mine === c.id ? "Your clan" : c.members >= 50 ? "Clan full" : owner ? "Transfer first" : "Join clan"}</button>
        </section>)}</div>
      {!results.length && <p>No matches. Try another name or create your own clan.</p>}
    </>}
    {view === "create" && !owner && <form className={css.card} onSubmit={e => {
      e.preventDefault();
      const data = new FormData(e.currentTarget);
      const name = String(data.get("name")).trim().replace(/\s+/g," ");
      if (name.length < 3 || s.clans.some(c => c.name.toLowerCase() === name.toLowerCase()))
        return report("Choose a unique name with at least three characters.");
      if (!confirm((mine ? "Leave " + mine.name + " to start " : "Start ") + name + "?")) return;
      const clan = {name, about: String(data.get("about")).trim(), emblem};
      save(createClan(s,clan),"",true);
    }}>
      <h2>Start a clan</h2><p>Up to 50 students from any college. Existing minutes stay with your previous clan.</p>
      <label>Clan name<input name="name" required maxLength={32} minLength={3}/></label>
      <label>What are you studying?<input name="about" maxLength={120} required pattern=".*\S.*"/></label>
      <fieldset><legend>Choose a shield</legend><div className={css.actions}>
        {badges.map((name,i) => <button key={name} type="button" aria-pressed={i === emblem}
          aria-label={name} onClick={() => choose(i)}><Shield index={i}/></button>)}
      </div></fieldset>
      <button className={css.primary}>Create clan</button>
    </form>}
    {view === "championship" && <div className={css.grid}>
      <section className={css.card}><Crown className={css.crown} size={42}/>
        <h2>{champions.map(h=>h.name + (h.retired ? " (deleted)" : "")).join(" & ") || "The crown awaits"}</h2>
        <p>Each Monday at midnight IST, the highest total wins the crown for seven days. Empty weeks have no winner. This demo checks the date while open and when reopened.</p>
        <button className={css.primary} onClick={() => {
          if (confirm("Advance the demo by one week and clear weekly scores?")) save(simulate(s),"Demo advanced one week.");
        }}>Simulate weekly reset</button>
        <p>Simulation advances the displayed deadline. Restore the sample data to return to the current week.</p>
      </section>
      <section className={css.card}><h2>Hall of Fame</h2>
        {!s.history.length && <p>Close a week to record the first champion.</p>}
        {s.history.map(h => <div key={h.start+h.name} className={css.entry}>
          <small>Week of {date(h.start)}</small><strong>{h.name}{h.retired && " (deleted)"} · {duration(h.minutes)}</strong></div>)}
      </section>
    </div>}
    <aside>Sample data · Saved in this browser only
      <button onClick={() => {
        if (confirm("Replace all demo clans and history with sample data?")) save(seed(Date.now()),"Sample data restored.");
      }}>Restore sample data</button></aside>
  </main>;
}
