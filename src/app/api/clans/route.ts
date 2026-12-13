import { createHash, randomUUID } from "node:crypto";
import { adminAuth, adminDb } from "../../../lib/firebaseAdmin";

import { careers, monday, WEEK, type Winner } from "../../clans/model";
import { measure, project, type Pulse, type Ledger } from "./score";

export const runtime = "nodejs";

type Member = { coLeader?:boolean; pulses?:Pulse[]; preview?:Ledger & {start:number}; joined?:number; college?:string; sharing?:boolean; shareSince?:number; recent?:string; week?:number; seconds?:number; id: string; user: string; name: string };
type Application = {id:string; user:string; name:string};
function mode(value:unknown) {
  if (value==="open" || value==="request" || value==="closed") return value;
  throw new Invalid("Choose a valid joining mode.");
}
type Team = { access?:ReturnType<typeof mode>; requests?:Application[]; goal?:number; emblem?:number; id: string; name: string; about: string; owner: string; members: Member[] };
class Invalid extends Error {}
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const clean = (value: unknown) => typeof value === "string" ? value.trim().replace(/\s+/gu," ") : "";
const reply = (body: object, status = 200) =>
  Response.json(body, {status, headers: {"Cache-Control":"private, no-store"}});

export async function POST(req: Request) {
  const live = process.env.NODE_ENV === "production" && process.env.VERCEL_ENV === "production";
  const suffix = live ? "Live" : process.env.VERCEL_ENV === "preview" ? "Preview" : "Dev";
  if (process.env.CLAN_DISABLE === "1") return reply({error:"Study Clans is temporarily unavailable."},503);
  const bearer = req.headers.get("authorization")?.match(/^Bearer (\S+)$/i);
  if (!bearer) return reply({error:"Please sign in."},401);
  const claims = await adminAuth.verifyIdToken(bearer[1], true).catch(() => null);
  if (!claims || claims.email_verified !== true) return reply({error:"Sign in with a verified account."},401);
  const body = await req.json().catch(() => null);
  if (!body || typeof body.action !== "string") return reply({error:"Invalid request."},400);
  const user = hash(claims.uid);
  const teams = adminDb.collection("studyClans" + suffix);
  const links = adminDb.collection("studyClanLinks" + suffix);
  const link = links.doc(user);
  const scores = adminDb.collection("studyClanWeeks" + suffix);
  const ledgers = adminDb.collection("studyClanCredits" + suffix);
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
        if (me.pulses?.length) me.preview = {...ledger,start};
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
        if (body.action==="pulse") {
          const pulse:Pulse = {tab:body.tab,until:now+90000};
          if (body.live === "yes") {
            const previous = me.pulses?.find(p=>p.tab===body.tab && p.until>now);
            pulse.since = previous?.since ?? now;
            if (me.preview?.start!==start) {
              const saved = (await tx.get(ledgers.doc(user + "-" + start))).data() as Ledger | undefined;
              me.preview = {start,days:saved?.days ?? Array<number>(7).fill(0),until:saved?.until ?? start};
            }
          }
          live.push(pulse);
        }
        if (!live.length) delete me.preview;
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
      // A single snapshot prevents a save appearing as both live and saved.
      const includeCareers = body.careerWeek !== start;
      const [list,weekly] = await adminDb.runTransaction(async tx => Promise.all([
        tx.get(teams.orderBy("name")),
        tx.get(includeCareers || body.history === true ? scores.orderBy("start") : scores.where("start",">=",start-WEEK))
      ]));
      const now = Date.now();
      const includeLive = body.preview === true;
      const totals = new Map<string,number>();
      let teamDays = Array<number>(7).fill(0);
      const completed:Winner[] = [];
      const past = new Map<number,Winner[]>();
      for (const doc of weekly.docs) {
        const row = doc.data();
        const w:Winner = {id:row.id,name:row.name,seconds:row.seconds,start:row.start};
        if (w.start === start && w.id === active?.team.id && Array.isArray(row.days)) teamDays = row.days;
        if (w.start === start) totals.set(w.id,w.seconds);
        if (w.start >= start || !w.seconds) continue;
        if (includeCareers) completed.push(w);
        if (body.history!==true && w.start<start-WEEK) continue;
        const best = past.get(w.start) ?? [];
        if (!best.length || w.seconds > best[0].seconds) past.set(w.start,[w]);
        else if (w.seconds === best[0].seconds) best.push(w);
      }
      const directory = list.docs.map(doc=>doc.data() as Team);
      const board = directory.map(t=>{
        const estimate:number[] = [];
        if (includeLive) for (const m of t.members) {
          project(m,start,now).forEach((n,i)=>{ estimate[i]=(estimate[i] ?? 0)+n; });
        }
        return {id:t.id,name:t.name,about:t.about,emblem:t.emblem ?? 0,
          access:t.access ?? "open",requestId:t.requests?.find(r=>r.user===user)?.id,
          size:t.members.length,seconds:totals.get(t.id) ?? 0,estimate};
      }).sort((a,b) => b.seconds-a.seconds || a.name.localeCompare(b.name));
      const team = directory.find(t=>t.id===active?.team.id);
      const me = team?.members.find(m=>m.user===user && m.id===active?.me.id);
      const summary = board.find(t=>t.id===team?.id);
      const mine = team && me && summary && active ? {...summary,me:me.id,owner:team.owner,
        requests:me.id===team.owner || me.coLeader
          ? (team.requests ?? []).map(({id,name})=>({id,name})) : [],
        goal:team.goal ?? 0,teamDays,personalDays:active.personalDays,
        sharing:!!me.sharing,members:team.members.map(m=>({
          coLeader:!!m.coLeader,id:m.id,name:m.name,college:m.college || "",recent:m.sharing ? m.recent || "" : "",
          seconds:m.week === start ? m.seconds ?? 0 : 0,
          estimate:includeLive ? project(m,start,now) : []
        }))} : null;
      return reply({environment:suffix,mine,board,start,careers:includeCareers ? careers(completed,start) : undefined,history:Array.from(past.values()).flat().sort((a,b)=>b.start-a.start)});
    }
    await adminDb.runTransaction(async tx => {
      const membership = await tx.get(link);
      const existing = membership.get("key");
      const pendingKey = membership.get("pendingKey");
      const {action} = body;
      if (action === "cancel") {
        if (existing || !pendingKey || membership.get("requestId") !== body.target)
          throw new Invalid("Request changed. Refresh first.");
        const ref = teams.doc(pendingKey);
        const team = (await tx.get(ref)).data() as Team | undefined;
        if (team?.id === body.id && team?.requests?.some(r=>r.user===user && r.id===body.target)) {
          tx.update(ref,{requests:team.requests.filter(r=>r.id!==body.target)});
        } else throw new Invalid("Request changed. Refresh first.");
        tx.delete(link);
        return;
      }
      if (action === "create" || action === "join" || action === "request") {
        if (pendingKey) throw new Invalid("Cancel your pending request first.");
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
          tx.create(ref,{access:mode(body.access ?? "open"),id:randomUUID(),name,about,emblem:[0,1,2,3].includes(body.emblem) ? body.emblem : 0,owner:member.id,members:[member]});
        } else {
          if (!team || team.id !== body.id) throw new Invalid("Clan changed. Refresh the directory.");
          if (team.members.length >= 50) throw new Invalid("Clan full.");
          const access = team.access ?? "open";
          if (action === "request" && access === "request") {
            const queue = team.requests ?? [];
            if (queue.length>=50) throw new Invalid("The request queue is full. Try again later.");
            const entry = {user,id:randomUUID(),name:member.name};
            tx.update(ref,{requests:[...queue,entry]});
            tx.create(link,{pendingKey:key,requestId:entry.id});
            return;
          }
          if (action!=="join" || access!=="open") throw new Invalid("Joining mode changed. Refresh first.");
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
      const owner = me.id === team.owner;
      const queue = team.requests ?? [];
      if (action==="approve" || action==="decline") {
        if (!owner && !me.coLeader) throw new Invalid("Only clan leaders can review requests.");
        const entry = queue.find(r=>r.id===body.target);
        if (!entry || team.access!=="request") throw new Invalid("Request no longer active.");
        const applicant = links.doc(entry.user);
        const pending = await tx.get(applicant);
        if (pending.get("key") || pending.get("pendingKey")!==existing || pending.get("requestId")!==entry.id)
          throw new Invalid("Applicant status changed.");
        const requests = queue.filter(r=>r.id!==entry.id);
        if (action==="decline") {
          tx.delete(applicant);
          tx.update(ref,{requests});
        } else {
          if (team.members.length>=50) throw new Invalid("Clan full.");
          const member = {user:entry.user,name:entry.name,id:randomUUID(),joined:Date.now()};
          tx.update(ref,{requests,members:[...team.members,member]});
          tx.set(applicant,{key:existing});
        }
        return;
      }
      if (!owner && !(action==="remove" && me.coLeader)) throw new Invalid("Only the owner can do that.");
      if (action === "settings") {
        const about = clean(body.about);
        const {goal,emblem} = body;
        if (about.length > 120 || !Number.isInteger(goal) || goal < 0 || goal > 2800 ||
            ![0,1,2,3].includes(emblem)) throw new Invalid("Check the description, shield and weekly hours.");
        const access = mode(body.access ?? team.access ?? "open");
        if (queue.length && access!=="request") throw new Invalid("Review all pending requests before changing access.");
        tx.update(ref,{about,goal,emblem,access});
        return;
      }
      if (action === "delete") {
        if (body.confirmation !== team.name) throw new Invalid("Enter the exact clan name.");
        for (const r of queue) {
          const pending = await tx.get(links.doc(r.user));
          if (pending.get("pendingKey")===existing && pending.get("requestId")===r.id && !pending.get("key"))
            continue;
          throw new Invalid("Request changed. Refresh first.");
        }
        for (const r of queue) tx.delete(links.doc(r.user));
        for (const m of team.members) tx.delete(links.doc(m.user));
        tx.delete(scores.doc(team.id + "-" + start));
        tx.delete(ref);
        return;
      }
      const target = team.members.find(m => m.id === body.target);
      if (!target || target.id === me.id) throw new Invalid("Select another current member.");
      if (!owner && (target.coLeader || target.id===team.owner)) throw new Invalid("Co-leaders can only remove ordinary members.");
      if (action === "transfer") {
        me.coLeader = false;
        target.coLeader = false;
        tx.update(ref,{owner:target.id,members:team.members});
      } else if (action==="promote" || action==="demote") {
        target.coLeader = action==="promote";
        tx.update(ref,{members:team.members});
      }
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
