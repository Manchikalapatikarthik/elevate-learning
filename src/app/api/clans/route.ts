import { createHash, randomUUID } from "node:crypto";
import { adminAuth, adminDb } from "../../../lib/firebaseAdmin";

import { monday, WEEK, type Winner } from "../../clans/model";
import { measure, type Ledger } from "./score";

export const runtime = "nodejs";

type Member = { pulses?:{tab:string;until:number}[]; joined?:number; college?:string; sharing?:boolean; shareSince?:number; recent?:string; week?:number; seconds?:number; id: string; user: string; name: string };
type Team = { goal?:number; emblem?:number; id: string; name: string; about: string; owner: string; members: Member[] };
class Invalid extends Error {}
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const clean = (value: unknown) => typeof value === "string" ? value.trim().replace(/\s+/gu," ") : "";
const reply = (body: object, status = 200) =>
  Response.json(body, {status, headers: {"Cache-Control":"private, no-store"}});

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") return reply({error:"Development only."},404);
  const bearer = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i);
  if (!bearer) return reply({error:"Please sign in."},401);
  const claims = await adminAuth.verifyIdToken(bearer[1], true).catch(() => null);
  if (!claims || claims.email_verified !== true) return reply({error:"Sign in with a verified account."},401);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.action !== "string") return reply({error:"Invalid request."},400);
  const user = hash(claims.uid);
  const teams = adminDb.collection("studyClansDev");
  const links = adminDb.collection("studyClanLinksDev");
  const link = links.doc(user);
  const scores = adminDb.collection("studyClanWeeksDev");
  const ledgers = adminDb.collection("studyClanCreditsDev");
  const start = monday(Date.now());
  async function sync(uid:string) {
    const ledgerRef = ledgers.doc(user + "-" + start);
    return adminDb.runTransaction(async tx => {
      const key = (await tx.get(link)).get("key");
      if (!key) return null;
      const ref = teams.doc(key);
      const team = (await tx.get(ref)).data() as Team | undefined;
      const me = team?.members.find(m => m.user === user);
      if (!team || !me) throw new Invalid("Membership changed. Refresh the page.");
      const now = Date.now();
      if (monday(now) !== start) throw new Invalid("New week started. Refresh once.");
      if (!me.joined) {
        me.joined = now;
        tx.update(ref,{members:team.members});
        return {team,me,personalDays:Array<number>(7).fill(0)};
      }
      const previous = (await tx.get(ledgerRef)).data() as Ledger | undefined;
      const since = Math.max(start,me.joined,previous?.until ?? 0);
      const sessions = await tx.get(adminDb.collection("users").doc(uid).collection("studySessions")
        .where("completedAt",">",new Date(since)).where("completedAt","<=",new Date(now))
        .orderBy("completedAt","asc"));
      const rows = sessions.docs.map(doc => {
        const row = doc.data();
        return {end:row.completedAt.toMillis(),seconds:typeof row.durationMinutes === "number" ? row.durationMinutes*60 : 0,
          subject:clean(row.subject).slice(0,100) || "General Study"};
      });
      const {gained,recent,ledger} = measure(rows,start,me.joined,now,previous);
      if (ledger.until > since) {
        if (gained) {
          const scoreRef = scores.doc(team.id + "-" + start);
          const score = await tx.get(scoreRef);
          const sum = score.get("seconds") ?? 0;
          // Only add new seconds from this membership, never a previous clan's credit.
          const prior = score.get("days") as number[] | undefined;
          const days = ledger.days.map((value,i) =>
            (prior?.[i] ?? 0) + value - (previous?.days[i] ?? 0));
          tx.set(scoreRef,{start,id:team.id,name:team.name,days,seconds:sum+gained});
          me.seconds = (me.week === start ? me.seconds ?? 0 : 0) + gained;
          me.week = start;
        }
        if (me.sharing && ledger.until > (me.shareSince ?? 0) && recent) me.recent = recent;
        tx.set(ledgerRef,ledger);
        tx.update(ref,{members:team.members});
      }
      return {team,me,personalDays:ledger.days};
    });
  }
  try {
    if (["watch","pulse","stop"].includes(body.action)) {
      const watching = body.action === "watch";
      if (!watching && (typeof body.tab !== "string" || !/^[a-f0-9-]{36}$/i.test(body.tab)))
        throw new Invalid("Invalid timer identifier.");
      const status = await adminDb.runTransaction(async tx => {
        const key = (await tx.get(link)).get("key");
        if (!key) return {};
        const ref = teams.doc(key);
        const team = (await tx.get(ref)).data() as Team | undefined;
        const me = team?.members.find(m => m.user === user);
        if (!team || !me) return {};
        const now = Date.now();
        if (watching) {
          if (body.team !== team.id) return {};
          return {ids:team.members.filter(m => m.pulses?.some(p=>p.until>now)).map(m=>m.id)};
        }
        if (body.member && body.member !== me.id) return {};
        const live = (me.pulses ?? []).filter(p => p.until>now && p.tab!==body.tab);
        if (body.action==="pulse") live.push({tab:body.tab,until:now+90000});
        me.pulses = live.slice(-5);
        tx.update(ref,{members:team.members});
        return {member:me.id};
      });
      return reply(status);
    }
    if (body.action === "sync") {
      await sync(claims.uid);
      return reply({ok:true});
    }
    if (body.action === "read") {
      const active = await sync(claims.uid);
      const [list,weekly] = await Promise.all([teams.get(),
        body.history === true ? scores.get() : scores.where("start",">=",start-WEEK).get()]);
      const totals = new Map<string,number>();
      let teamDays = Array<number>(7).fill(0);
      const past = new Map<number,Winner[]>();
      for (const doc of weekly.docs) {
        const row = doc.data();
        const w:Winner = {id:row.id,name:row.name,seconds:row.seconds,start:row.start};
        if (w.start === start && w.id === active?.team.id && Array.isArray(row.days)) teamDays = row.days;
        if (w.start === start) totals.set(w.id,w.seconds);
        if (w.start >= start || !w.seconds) continue;
        const best = past.get(w.start) ?? [];
        if (!best.length || w.seconds > best[0].seconds) past.set(w.start,[w]);
        else if (w.seconds === best[0].seconds) best.push(w);
      }
      const summary = (t:Team) => ({id:t.id,name:t.name,about:t.about,emblem:t.emblem ?? 0,
        size:t.members.length,seconds:totals.get(t.id) ?? 0});
      const board = list.docs.map(doc => summary(doc.data() as Team))
        .sort((a,b) => b.seconds-a.seconds || a.name.localeCompare(b.name));
      const mine = active && {...summary(active.team), me:active.me.id, owner:active.team.owner,
        goal:active.team.goal ?? 0,teamDays,personalDays:active.personalDays,
        sharing:!!active.me.sharing, members:active.team.members.map(m => ({
          id:m.id,name:m.name,college:m.college || "",recent:m.sharing ? m.recent || "" : "",
          seconds:m.week === start ? m.seconds ?? 0 : 0
        }))};
      return reply({mine,board,start,history:Array.from(past.values()).flat().sort((a,b)=>b.start-a.start)});
    }
    await adminDb.runTransaction(async tx => {
      const existing = (await tx.get(link)).get("key");
      const {action} = body;
      if (action === "create" || action === "join") {
        if (existing) throw new Invalid("Leave your current clan first. Owners must transfer ownership or delete the clan.");
        const name = clean(body.name);
        const about = clean(body.about);
        if (name.length < 3 || name.length > 32 || about.length > 120) throw new Invalid("Use 3–32 characters for the name and up to 120 for the description.");
        const key = hash(name.normalize("NFKC").toLowerCase());
        const ref = teams.doc(key);
        const team = (await tx.get(ref)).data() as Team | undefined;
        const member = {user, joined:Date.now(), id:randomUUID(), name:clean(claims.name).slice(0,60) || "ELEVIT student"};
        if (action === "create") {
          if (team) throw new Invalid("That clan name is taken.");
          tx.create(ref,{id:randomUUID(),name,about,emblem:[0,1,2,3].includes(body.emblem) ? body.emblem : 0,owner:member.id,members:[member]});
        } else {
          if (!team || team.id !== body.id) throw new Invalid("Clan changed. Refresh the directory.");
          if (team.members.length >= 50) throw new Invalid("Clan full.");
          tx.update(ref,{members:[...team.members,member]});
        }
        tx.create(link,{key});
        return;
      }
      if (!existing) throw new Invalid("You have no active clan.");
      const ref = teams.doc(existing);
      const team = (await tx.get(ref)).data() as Team | undefined;
      const me = team?.members.find(m => m.user === user);
      if (!team || !me || team.id !== body.id) throw new Invalid("Membership changed. Refresh first.");
      if (action === "profile") {
        me.college = clean(body.college).slice(0,80);
        if (!me.sharing && body.sharing === true) me.shareSince = Date.now();
        me.sharing = body.sharing === true;
        if (!me.sharing) me.recent = "";
        tx.update(ref,{members:team.members});
        return;
      }
      if (action === "leave") {
        if (me.id === team.owner) throw new Invalid("Transfer ownership or delete the clan before leaving.");
        tx.update(ref,{members:team.members.filter(m => m.id !== me.id)});
        tx.delete(link);
        return;
      }
      if (me.id !== team.owner) throw new Invalid("Only the owner can do that.");
      if (action === "settings") {
        const about = clean(body.about);
        const {goal,emblem} = body;
        if (about.length > 120 || !Number.isInteger(goal) || goal < 0 || goal > 2800 ||
            ![0,1,2,3].includes(emblem)) throw new Invalid("Check the description, shield and weekly hours.");
        tx.update(ref,{about,goal,emblem});
        return;
      }
      if (action === "delete") {
        if (body.confirmation !== team.name) throw new Invalid("Enter the exact clan name.");
        for (const m of team.members) tx.delete(links.doc(m.user));
        tx.delete(scores.doc(team.id + "-" + start));
        tx.delete(ref);
        return;
      }
      const target = team.members.find(m => m.id === body.target);
      if (!target || target.id === me.id) throw new Invalid("Select another current member.");
      if (action === "transfer") tx.update(ref,{owner:target.id});
      else if (action === "remove") {
        tx.update(ref,{members:team.members.filter(m => m.id !== target.id)});
        tx.delete(links.doc(target.user));
      } else throw new Invalid("Unknown action.");
    });
    return reply({ok:true});
  } catch (err) {
    if (err instanceof Invalid) return reply({error:err.message},409);
    return reply({error:"Firestore request failed. Check Firebase Admin setup and refresh."},500);
  }
}
