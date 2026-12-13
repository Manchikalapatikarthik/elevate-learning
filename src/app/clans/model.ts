export type Clan = {
  name: string; about: string; emblem: number; members: number; minutes: number;
};
export type State = {
  clans: Clan[]; advance: number; mine: number; personal: number; start: number;
  day: number; today: number; history: { name: string; minutes: number; start: number }[];
};

const DAY = 86400000;
const IST = 19800000;
export const WEEK = DAY * 7;
export const dayOf = (now: number) => Math.floor((now + IST) / DAY);
export const monday = (now: number) =>
  (dayOf(now) - ((dayOf(now) + 3) % 7)) * DAY - IST;

export function seed(now: number): State {
  return {
    clans: [
      { name: "Circuit Breakers", about: "ECE and GATE prep across campuses.", emblem: 0, members: 18, minutes: 5745 },
      { name: "Night Scholars", about: "Evening revisions and quiet reading.", emblem: 1, members: 18, minutes: 5760 },
      { name: "Quantum Minds", about: "Physics, maths and problem solving.", emblem: 2, members: 16, minutes: 4830 },
      { name: "Paper Planes", about: "A morning session before college.", emblem: 3, members: 50, minutes: 4290 },
    ],
    advance: 0, mine: 0, personal: 320, start: monday(now), day: dayOf(now), today: 0, history: [],
  };
}
export function ranking(s: State) {
  return s.clans.map((c, id) => ({...c, id}))
    .sort((a,b) => b.minutes - a.minutes || a.id - b.id);
}
export function closeWeek(s: State, start = s.start + WEEK): State {
  const board = ranking(s);
  const winners = board.filter(c => c.minutes > 0 && c.minutes === board[0].minutes)
    .map(({ name, minutes }) => ({ name, minutes, start: s.start }));
  return { ...s, start, personal: 0, today: 0,
    clans: s.clans.map(c => ({...c, minutes: 0})),
    history: [...winners, ...s.history] };
}
export function tick(s: State, now: number) {
  const current = monday(now) + s.advance;
  if (current > s.start) s = closeWeek(s, current);
  return s.day === dayOf(now) ? s : {...s, day: dayOf(now), today: 0};
}
export function simulate(s: State): State {
  return {...closeWeek(s), advance: s.advance + WEEK};
}
export function credit(s: State): State {
  const amount = Math.min(25, 480 - s.today);
  return {...s, personal: s.personal + amount, today: s.today + amount,
    clans: s.clans.map((c,i) => i === s.mine ? {...c, minutes: c.minutes + amount} : c)};
}
export function move(s: State, target: number): State {
  if (!s.clans[target] || target === s.mine || s.clans[target].members >= 50) return s;
  return {...s, mine: target, personal: 0,
    clans: s.clans.map((c,i) => ({...c, members: c.members + Number(i === target) - Number(i === s.mine)}))};
}
