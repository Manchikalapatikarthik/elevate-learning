export type Clan = {
  peers?: {id: number; minutes: number}[];
  nextId?: number;
  owner?: number; former?: number;
  name: string; about: string; emblem: number; members: number; minutes: number;
};
export type State = {
  clans: Clan[]; advance: number; mine: number; personal: number; start: number;
  day: number; today: number; history: { retired?: boolean; name: string; minutes: number; start: number }[];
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
    clans: s.clans.map(c => ({...c, former: 0, minutes: 0,
      peers: c.peers?.map(peer => ({...peer, minutes: 0}))})),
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
  if (!s.clans[s.mine]) return s;
  const amount = Math.min(25, 480 - s.today);
  return {...s, personal: s.personal + amount, today: s.today + amount,
    clans: s.clans.map((c,i) => i === s.mine ? {...c, minutes: c.minutes + amount} : c)};
}
// ID 0 is the local student. Positive IDs are stable within each sample clan.
// Older saves had counts only. A sole member inherits ownership.
export function ownerId(s: State) {
  const clan = s.clans[s.mine];
  if (!clan) return -1;
  return clan.owner ?? (clan.members === 1 ? 0 : 1);
}

export function move(s: State, target: number): State {
  const dest = s.clans[target];
  if (ownerId(s) === 0 || !dest || target === s.mine || dest.members >= 50) return s;
  return {...s, mine: target, personal: 0, clans: s.clans.map((c,i) => {
    if (i === s.mine) return {...c, members: c.members - 1,
      former: (c.former ?? 0) + s.personal};
    if (i === target) return {...c, members: c.members + 1,
      owner: c.members === 0 ? 0 : (c.owner ?? 1)};
    return c;
  })};
}

export function createClan(s: State, info: Pick<Clan,"name" | "about" | "emblem">) {
  if (ownerId(s) === 0) return s;
  const clan = {...info, members: 0, minutes: 0};
  return move({...s, clans: [...s.clans,clan]},s.clans.length);
}

export function transfer(s: State, id: number): State {
  if (ownerId(s) !== 0 || !peers(s).some(p => p.id === id)) return s;
  return {...s, clans: s.clans.map((c,i) => i === s.mine ? {...c, owner: id} : c)};
}

// Materialize older count-only sample rosters before editing them.
// IDs and earned time must stay with the same student after a removal.
function peers(s: State) {
  const c = s.clans[s.mine];
  if (!c) return [];
  if (c.peers) return c.peers;
  const count = c.members - 1;
  const pool = Math.max(0, c.minutes - s.personal - (c.former ?? 0));
  const total = count * (count + 1) / 2;
  let sum = 0;
  return Array.from({length:count}, (_,j) => {
    const before = sum;
    sum += count - j;
    return {id: j + 1, minutes: Math.floor(pool * sum / total) - Math.floor(pool * before / total)};
  });
}

export function addSampleMember(s: State): State {
  const clan = s.clans[s.mine];
  if (ownerId(s) !== 0 || clan.members >= 50) return s;
  const id = clan.nextId ?? clan.members;
  const updated = {...clan, members: clan.members + 1, nextId: id + 1,
    peers: [...peers(s), {id, minutes: 0}]};
  return {...s, clans: s.clans.map((c,i) => i === s.mine ? updated : c)};
}

export function removeMember(s: State, id: number): State {
  if (ownerId(s) !== 0 || id <= 0) return s;
  const clan = s.clans[s.mine];
  const list = peers(s);
  const target = list.find(p => p.id === id);
  if (!target) return s;
  const updated = {...clan, members: clan.members - 1,
    nextId: clan.nextId ?? clan.members,
    peers: list.filter(p => p.id !== id),
    former: (clan.former ?? 0) + target.minutes};
  return {...s, clans: s.clans.map((c,i) => i === s.mine ? updated : c)};
}

const names = ["Aditi","Vijay","Meera","Aarav","Sneha","Rohan","Diya","Nikhil","Isha","Dev"];
const colleges = ["SRM","VIT","Sathyabama","Anna University","SSN"];
const subjects = ["Signals & Systems","Digital Electronics","Engineering Maths","Networks","Control Systems"];

export function roster(s: State) {
  const c = s.clans[s.mine];
  if (!c) return [];
  return [{id: 0, minutes: s.personal}, ...peers(s)].map(({id, minutes}) => {
    const j = id - 1;
    const initial = "RKSMP"[Math.floor(j/10)] ?? String(id);
    return {
      id, owner: ownerId(s) === id,
      name: id ? names[j % names.length] + " " + initial + "." : "You",
      college: id ? colleges[j % colleges.length] : "Sathyabama",
      sampleSession: id ? subjects[(j + s.mine) % subjects.length] : null,
      minutes,
    };
  });
}

// A deleted clan has no active roster. Keep past wins separate from any
// new clan that later takes the same name. Preserve the daily credit cap.
export function deleteClan(s: State, confirmation: string): State {
  const clan = s.clans[s.mine];
  if (!clan || ownerId(s) !== 0 || confirmation.trim() !== clan.name) return s;
  return {
    ...s, mine: -1, personal: 0,
    clans: s.clans.filter((_, index) => index !== s.mine),
    history: s.history.map(h => h.name === clan.name ? {...h, retired:true} : h),
  };
}
