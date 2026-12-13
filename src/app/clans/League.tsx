import { Trophy } from "lucide-react";
import { duration, league, levelSeconds, tiers, type Career } from "./model";
import css from "./clans.module.css";

export default function League({record,saved}:{record?:Career;saved:number}) {
  const trophies=record?.trophies ?? 0;
  const {tier,next}=league(trophies);
  const seconds=(record?.seconds ?? 0)+saved;
  const level=1+Math.floor(seconds/levelSeconds);
  return <details className={css.league}>
    <summary>
      <Trophy aria-hidden size={20} color={tier.color}/>
      <strong>{tier.name} · Level {level}</strong>
      <span>{trophies.toLocaleString("en-IN")} trophies</span>
    </summary>
    <small>Last week · +{record?.lastAward ?? 0} trophies</small>
    {next ? <label>{next.min-trophies} trophies to {next.name}
      <progress value={trophies-tier.min} max={next.min-tier.min}/>
    </label> : <p>Legend · Highest league reached</p>}
    <label>{duration(levelSeconds-seconds%levelSeconds)} to level {level+1}
      <progress value={seconds%levelSeconds} max={levelSeconds}/>
    </label>
    <p>Gain a level every 50 hours of saved clan time. Levels and trophies carry over each Monday.</p>
    <p>Weekly trophies · 1st +250 · 2nd +150 · 3rd +100 · Other scoring clans +25. Ties share a place and its reward. Zero time earns nothing.</p>
    {tiers.map(t=><div className={css.tierLine} key={t.name}>
      <Trophy aria-hidden size={16} color={t.color}/>
      <span>{t.name}{t===tier?" · Current":""}</span><b>{t.min.toLocaleString("en-IN")}+</b>
    </div>)}
  </details>;
}
