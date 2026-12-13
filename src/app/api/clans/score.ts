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
