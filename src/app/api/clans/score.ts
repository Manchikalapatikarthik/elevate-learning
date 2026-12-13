import { DAY } from "../../clans/model";

export type Ledger = { until:number; days:number[] };
export type Session = { end:number; seconds:number; subject:string };

// Sessions are ordered by completion time. Intersect with the membership,
// exclude overlaps and split at IST midnight before applying the daily cap.
export function measure(sessions:Session[], start:number, joined:number, now:number, old?:Ledger) {
  const days = old?.days.slice() ?? Array<number>(7).fill(0);
  let until = Math.max(start,joined,old?.until ?? 0);
  let gained = 0;
  let recent = "";
  for (const row of sessions) {
    if (!Number.isFinite(row.end) || row.end <= until || row.end > now ||
        row.end >= start + 7*DAY || !Number.isFinite(row.seconds) || row.seconds < 1) continue;
    let from = Math.max(until,row.end - Math.round(row.seconds)*1000);
    while (from < row.end) {
      const i = Math.floor((from-start)/DAY);
      const stop = Math.min(row.end,start + (i+1)*DAY);
      const seconds = Math.min(28800-days[i],Math.floor((stop-from)/1000));
      days[i] += seconds;
      gained += seconds;
      from = stop;
    }
    until = row.end;
    recent = row.subject;
  }
  return {gained, recent, ledger:{until,days}};
}

// Extrapolate at most 30 seconds past this read. No writes and no client-supplied
// durations. A member with overlapping tabs has a single active interval.
export type Pulse = {tab:string;until:number;since?:number};
type TimedMember = {pulses?:Pulse[]; joined?:number; preview?:Ledger & {start:number}};

export function project(member:TimedMember, start:number, now:number):number[] {
  const active = member.pulses?.filter(p=>p.until>now && typeof p.since==="number") ?? [];
  if (!active.length) return [];
  const old = member.preview?.start===start ? member.preview : undefined;
  const from = Math.max(member.joined ?? start,start,old?.until ?? 0,
    Math.min(...active.map(p=>p.since ?? now)));
  const expires = Math.max(...active.map(p=>p.until));
  return Array.from({length:31},(_,index)=>{
    const end = now+index*1000;
    if (end<=from || end>=expires || end>=start+7*DAY) return 0;
    // Only tabs that are still active can contribute an estimate.
    const first = Math.max(from,Math.min(...active.filter(p=>p.until>end).map(p=>p.since ?? end)));
    let value=0;
    for (let i=Math.floor((first-start)/DAY);i<7 && start+i*DAY<end;i++) {
      const seconds = Math.floor((Math.min(end,start+(i+1)*DAY)-Math.max(first,start+i*DAY))/1000);
      value+=Math.max(0,Math.min(seconds,28800-(old?.days[i] ?? 0)));
    }
    return value;
  });
}
