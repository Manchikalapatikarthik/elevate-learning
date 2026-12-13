import { useEffect, useState } from "react";
import { Trophy, Medal } from "lucide-react";
import { DAY, duration, weekStreak, type Data, type Summary } from "./model";
import css from "./clans.module.css";

export function ClanTag({id}:{id:string}) {
  const [note,setNote] = useState("");
  const tag="#"+id;
  return <div className={css.tag}>
    <small>CLAN TAG</small><code>{tag}</code>
    <button onClick={async()=>{
      try { await navigator.clipboard.writeText(tag); setNote("Copied"); }
      catch {setNote("Select the tag above to copy it.");}
    }}>Copy tag</button>
    <span aria-live="polite">{note}</span>
  </div>;
}

export function Podium({board}:{board:Summary[]}) {
  const groups = new Map<number,Summary[]>();
  let place=0;
  for (let i=0;i<board.length;i++) {
    const team=board[i];
    if (!team.seconds) break;
    if (!i || team.seconds !== board[i-1].seconds) place=i+1;
    if (place>3) break;
    const group=groups.get(place) ?? [];
    group.push(team);
    groups.set(place,group);
  }
  if (!groups.size) return <div className={css.ribbon}>The podium opens when a clan earns its first second.</div>;
  return <section aria-label="Current podium" className={css.podium}>
    {[1,2,3].map(rank=>{
      const group=groups.get(rank);
      const Icon=rank===1?Trophy:Medal;
      return <div key={rank} data-place={rank}>
        <Icon aria-hidden="true" size={28}/><small>#{rank} · {["GOLD","SILVER","BRONZE"][rank-1]}</small>
        {group ? <><strong>{group.map(c=>c.name).join(" · ")}</strong>
          <b>{duration(group[0].seconds)}</b></> : <span>—</span>}
      </div>;
    })}
  </section>;
}

const labels=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
export function Activity({team,start}:{team:NonNullable<Data["mine"]>; start:number}) {
  const [personal,select]=useState(false);
  const [today,setToday]=useState(-1);
  useEffect(()=>{
    const update=()=>setToday(Math.floor((Date.now()-start)/DAY));
    update();
    const timer=setInterval(update,30000);
    return ()=>clearInterval(timer);
  },[start]);
  const days=personal?team.personalDays:team.teamDays;
  const peak=Math.max(...days,1);
  const missing=team.seconds-team.teamDays.reduce((a,b)=>a+b,0);
  const streak=weekStreak(team.personalDays,today);
  return <section className={css.card+" "+css.activity}>
    <div className={css.heading}>
      <div><small>MONDAY – SUNDAY · IST</small><h2>Daily study time</h2></div>
      <div className={css.actions}>
        <button aria-pressed={!personal} onClick={()=>select(false)}>Clan</button>
        <button aria-pressed={personal} onClick={()=>select(true)}>You</button>
      </div>
    </div>
    <p>{personal ? "Your credited time across all clans this week." : "Combined credit earned in this clan, including former members."}</p>
    <div className={css.bars}>
      {days.map((value,i)=><div key={i} data-today={today===i} title={labels[i]+" · "+duration(value)}>
        <small>{value>=3600 ? +(value/3600).toFixed(1)+"h" : value>=60 ? Math.floor(value/60)+"m" : value+"s"}</small>
        <div className={css.track}><span style={{height:(100*value/peak)+"%",minHeight:value?3:0}}/></div>
        <b>{labels[i]}</b>
      </div>)}
    </div>
    <div className={css.heading}><strong>Personal streak this week · {streak} {streak===1?"day":"days"}</strong>
      <span>Chart total · {duration(days.reduce((a,b)=>a+b,0))}</span></div>
    {!personal && missing>0 && <p>{duration(missing)} earned before daily tracking is included in the weekly total only.</p>}
  </section>;
}
