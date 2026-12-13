export const DAY = 86400000;
export const WEEK = DAY * 7;
export const IST = 19800000;
export function monday(now: number) {
  const day = Math.floor((now + IST) / DAY);
  return (day - (day + 3) % 7) * DAY - IST;
}
export type Summary = { id:string; name:string; about:string; emblem:number; size:number; seconds:number };
export type Winner = { id:string; name:string; seconds:number; start:number };
export type Person = { id:string; name:string; college:string; recent:string; seconds:number };
export type Data = {
  start:number; board:Summary[]; history:Winner[];
  mine: null | (Summary & { me:string; owner:string; sharing:boolean; goal:number; teamDays:number[]; personalDays:number[]; members:Person[] });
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
