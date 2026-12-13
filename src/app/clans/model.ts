export const DAY = 86400000;
export const WEEK = DAY * 7;
export const IST = 19800000;
export function monday(now: number) {
  const day = Math.floor((now + IST) / DAY);
  return (day - (day + 3) % 7) * DAY - IST;
}
export type Summary = { career?:Career; access?:"open"|"request"|"closed"; requestId?:string; estimate?:number[]; pending?:number; id:string; name:string; about:string; emblem:number; size:number; seconds:number };
export type Winner = { id:string; name:string; seconds:number; start:number };
export type Person = { coLeader?:boolean; estimate?:number[]; pending?:number; id:string; name:string; college:string; recent:string; seconds:number };
export type Data = {
  environment?:"Live"|"Preview"|"Dev";
  start:number; board:Summary[]; history:Winner[];
  mine: null | (Summary & { me:string; owner:string; requests:{id:string; name:string}[]; sharing:boolean; goal:number; teamDays:number[]; personalDays:number[]; members:Person[] });
};
export function duration(seconds:number) {
  return Math.floor(seconds/3600) + "h " + Math.floor(seconds/60)%60 + "m " + seconds%60 + "s";
}

export function gap(board:Summary[],mine:Summary) {
  const rival = board.find(c=>c.id!==mine.id);
  if (!rival) return "Waiting for another clan to join the race.";
  const diff = rival.seconds - mine.seconds;
  if (diff===0) return mine.seconds ? "Tied for first · 1 more second takes the lead." : "The first saved second takes the lead.";
  if (diff<0) return "Leading by " + duration(-diff) + " over " + rival.name + ".";
  return duration(diff + 1) + " more to pass " + rival.name + " for first place.";
}

export function weekStreak(days:number[],today:number) {
  let i = Math.min(6,today);
  if (!days[i]) i--;
  let count = 0;
  while (i>=0 && days[i]>0) { count++; i--; }
  return count;
}

// Always project from the latest immutable saved snapshot, never a prior estimate.
export function projected(data:Data, age:number):Data {
  const index = Math.floor(age);
  if (index<0 || index>30) return data;
  function add<T extends Summary | Person>(item:T) {
    const pending = item.estimate?.[index] ?? 0;
    return {...item,seconds:item.seconds+pending,pending};
  }
  const board=data.board.map(add).sort((a,b)=>b.seconds-a.seconds || a.name.localeCompare(b.name));
  const mine=data.mine && {...add(data.mine),members:data.mine.members.map(add)};
  return {...data,board,mine};
}

// One result per week. Missing weeks break a streak.
export function championship(history:Winner[], start:number) {
  const weeks = new Map<number,Winner[]>();
  for (const w of history) {
    if (w.start>=start || w.seconds<=0 || monday(w.start)!==w.start) continue;
    const leaders=weeks.get(w.start);
    if (!leaders || leaders[0].seconds<w.seconds) weeks.set(w.start,[w]);
    else if (leaders[0].seconds===w.seconds && !leaders.some(t=>t.id===w.id)) leaders.push(w);
  }
  const results=Array.from(weeks.entries()).sort(([a],[b])=>b-a);
  const records=new Map<string,{id:string;name:string;titles:number;streak:number}>();
  for (const [week,leaders] of results) {
    leaders.sort((a,b)=>a.name.localeCompare(b.name));
    for (const w of leaders) {
      const record=records.get(w.id) ?? {id:w.id,name:w.name,titles:0,streak:0};
      record.titles++;
      if (week===start-(record.streak+1)*WEEK) record.streak++;
      records.set(w.id,record);
    }
  }
  return {results,holders:weeks.get(start-WEEK) ?? [],
    records:Array.from(records.values()).sort((a,b)=>b.titles-a.titles || a.name.localeCompare(b.name))};
}

export const tiers = [
  {name:"Bronze",min:0,color:"#ad6039"},
  {name:"Silver",min:500,color:"#758599"},
  {name:"Gold",min:1000,color:"#ba8316"},
  {name:"Platinum",min:2000,color:"#407f7c"},
  {name:"Diamond",min:3500,color:"#377dbc"},
  {name:"Master",min:5000,color:"#885598"},
  {name:"Legend",min:7500,color:"#b53d31"}
];
export type Career = {id:string; trophies:number; seconds:number; lastAward:number};
export const levelSeconds = 50*3600;
export function league(trophies:number) {
  const index=tiers.filter(t=>t.min<=trophies).length-1;
  return {tier:tiers[index],next:tiers[index+1]};
}

// Compute from one saved score per clan per week. Never increment on reads.
export function careers(rows:Winner[], start:number):Career[] {
  const weeks=new Map<number,Map<string,Winner>>();
  for (const w of rows) {
    if (w.start>=start || monday(w.start)!==w.start || !Number.isFinite(w.seconds) || w.seconds<=0) continue;
    const week=weeks.get(w.start) ?? new Map<string,Winner>();
    if ((week.get(w.id)?.seconds ?? 0)<w.seconds) week.set(w.id,w);
    weeks.set(w.start,week);
  }
  const totals=new Map<string,Career>();
  for (const [week,entries] of weeks) {
    const sorted=Array.from(entries.values()).sort((a,b)=>b.seconds-a.seconds);
    let rank=1;
    sorted.forEach((w,i)=>{
      if (i && w.seconds!==sorted[i-1].seconds) rank=i+1;
      const award=[250,150,100][rank-1] ?? 25;
      const record=totals.get(w.id) ?? {id:w.id,trophies:0,seconds:0,lastAward:0};
      record.trophies+=award;
      record.seconds+=w.seconds;
      if (week===start-WEEK) record.lastAward=award;
      totals.set(w.id,record);
    });
  }
  return Array.from(totals.values());
}
