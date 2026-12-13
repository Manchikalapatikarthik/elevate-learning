import Link from "next/link";
import { Crown, Trophy } from "lucide-react";
import { championship, duration, WEEK, type Data } from "./model";
import css from "./clans.module.css";

const date = (value:number) => new Date(value).toLocaleDateString("en-GB",{
  timeZone:"Asia/Kolkata",day:"numeric",month:"short",year:"numeric"
});
const range = (week:number) => date(week)+" – "+date(week+WEEK-1);

export default function Championship({data}:{data:Data}) {
  const {start,history,board,mine}=data;
  const {results,holders,records}=championship(history,start);
  const leaders=board.filter(c=>c.seconds>0 && c.seconds===board[0]?.seconds);
  const mineRecord=records.find(r=>r.id===mine?.id);
  return <div className={css.grid}>
    <div className={css.cupStack}>
      <section className={css.card+" "+css.cup}>
        <Crown aria-hidden size={40} className={css.crown}/>
        <small>{holders.length>1?"SHARED CROWN":"WEEKLY CROWN"} · {range(start-WEEK)}</small>
        {holders.length ? <>
          <h2>{holders.map(w=>w.name).join(" & ")}</h2>
          <strong>{duration(holders[0].seconds)} saved{holders.length>1?" per clan":""}</strong>
          <p>Crown held until {date(start+WEEK)} at midnight IST.</p>
        </> : <><h2>The crown awaits</h2><p>No clan earned time last week.</p></>}
        {mine && <div className={css.cupLine}>
          <b>{mine.name}</b>
          <span>{mineRecord?.titles ?? 0} weekly {(mineRecord?.titles ?? 0)===1?"title":"titles"}</span>
          <small>Current winning streak · {mineRecord?.streak ?? 0} {(mineRecord?.streak ?? 0)===1?"week":"weeks"}</small>
        </div>}
      </section>
      <section className={css.card}>
        <small>THIS WEEK · {range(start)}</small>
        <h2>{leaders.length>1?"Tied for first":leaders.length?"In the lead":"Race open"}</h2>
        {leaders.map(c=><div className={css.cupLine} key={c.id}><b>{c.name}</b><span>{duration(c.seconds)}</span></div>)}
        <p>Only time credited to the clan before Monday at 12 AM IST counts. Tied leaders share the title. Live estimates are excluded.</p>
        <Link href="/clans/leaderboard" className={css.link}>See standings ↗</Link>
      </section>
    </div>
    <section className={css.card}>
      <Trophy size={28} className={css.crown} aria-hidden/>
      <h2>Hall of Fame</h2>
      {!results.length ? <p>The first winning week will appear here after Monday’s reset.</p> : <>
        <p>{results.length} winning {results.length===1?"week":"weeks"} · Shared wins count as one title per clan.</p>
        <details open className={css.cupList}><summary>All-time titles</summary>
          {records.map(r=><div className={css.cupLine} key={r.id}>
            <b>{r.name}{r.id===mine?.id?" · Yours":""}</b>
            <span>{r.titles} {r.titles===1?"title":"titles"}</span>
            <small>#{r.id.slice(0,8)}{r.streak>1?" · "+r.streak+" consecutive wins":""}</small>
          </div>)}
        </details>
        <details open className={css.cupList}><summary>Weekly results</summary>
          {results.map(([week,teams])=><div key={week} className={css.cupLine}>
            <small>{range(week)}{teams.length>1?" · TIE":""}</small>
            <b>{teams.map(t=>t.name).join(" & ")}</b>
            <span>{duration(teams[0].seconds)}{teams.length>1?" each":""}</span>
          </div>)}
        </details>
      </>}
    </section>
  </div>;
}
