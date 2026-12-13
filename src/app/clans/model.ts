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
  mine: null | (Summary & { me:string; owner:string; sharing:boolean; members:Person[] });
};
export function duration(seconds:number) {
  return Math.floor(seconds/3600) + "h " + Math.floor(seconds/60)%60 + "m " + seconds%60 + "s";
}
