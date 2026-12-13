import { Crown, ChevronDown } from "lucide-react";
import { type Data, duration } from "./model";
import RecentSession from "./RecentSession";
import css from "./clans.module.css";

type Props = {
  team: NonNullable<Data["mine"]>;
  busy:boolean;
  studying:string[]|null;
  run:(action:string, fields:Record<string,unknown>)=>Promise<void>;
};

export default function Members({team,busy,run,studying}:Props) {
  const owner = team.owner===team.me;
  const me = team.members.find(m=>m.id===team.me);
  const former = team.seconds-team.members.reduce((n,m)=>n+m.seconds,0);
  return <section className={css.card}>
    {!!team.requests.length && <section>
      <h2>Join requests · {team.requests.length}</h2>
      {team.size>=50 && <p>All 50 places are taken. Approvals will resume when a place opens.</p>}
      {team.requests.map(r=><div className={css.tag} key={r.id}>
        <strong>{r.name}</strong> <small>#{r.id.slice(0,6)}</small>
        <div className={css.actions}>
          <button className={css.primary} disabled={busy || team.size>=50} onClick={()=>run("approve",{id:team.id,target:r.id})}>Approve</button>
          <button disabled={busy} onClick={()=>run("decline",{id:team.id,target:r.id})}>Decline</button>
        </div>
      </div>)}
    </section>}
    <h2>Clan members</h2><p>Select a name to see the profile.</p>
    <div className={css.list}>
      {team.members.map(m=><details key={m.id}>
        <summary><span className={css.initial}>{m.name[0]}</span>
          <span><strong>{m.name}{m.id===team.me && " (you)"}</strong>
            <small>{m.id===team.owner?<><Crown className={css.crown} size={14}/> Owner</>:m.coLeader?"Co-leader":"Member"} · {m.id.slice(0,6)}</small>
            {studying?.includes(m.id) && <small className={css.online}>Studying now</small>}
          </span><span className={css.timeCell}><b>{duration(m.seconds)}</b>
            {!!m.pending && <small>incl. +{duration(m.pending)} live</small>}</span><ChevronDown size={16}/></summary>
        <div className={css.bio}>
          <small>COLLEGE</small>{m.college||"Not shared"}
          <small>RECENT SESSION</small>{m.id===team.me?<RecentSession/>:m.recent||"No session shared"}
          {!!m.pending && <><small>SAVED</small>{duration(m.seconds-m.pending)}</>}
          <small>{m.pending?"ESTIMATED CONTRIBUTION":"WEEKLY CONTRIBUTION"}</small>{duration(m.seconds)} · {team.seconds?(100*m.seconds/team.seconds).toFixed(1):0}%
          <progress aria-label="Share of clan time" max={team.seconds||1} value={m.seconds}/>
          {team.me!==m.id && (owner || (me?.coLeader && !m.coLeader && m.id!==team.owner)) && <div className={css.actions}>
            {owner && <>
            <button disabled={busy} onClick={()=>{
              if (confirm(m.coLeader ? "Return "+m.name+" to member?" : "Allow "+m.name+" to review requests and remove ordinary members?"))
                run(m.coLeader?"demote":"promote",{id:team.id,target:m.id});
            }}>{m.coLeader?"Demote to member":"Make co-leader"}</button>
            <button disabled={busy} onClick={()=>{
              if (confirm("Transfer ownership to "+m.name+" ("+m.id.slice(0,6)+") and lose owner controls?"))
                run("transfer",{id:team.id,target:m.id});
            }}>Transfer ownership</button></>}
            <button className={css.remove} disabled={busy} onClick={()=>{
              if (confirm("Remove "+m.name+" ("+m.id.slice(0,6)+")? Credited time stays with this clan."))
                run("remove",{id:team.id,target:m.id});
            }}>Remove member</button></div>}
        </div>
      </details>)}
    </div>
    {former>0 && <p>Former members · {duration(former)}</p>}
    <details className={css.danger}><summary>Edit my profile</summary>
      <form onSubmit={e=>{
        e.preventDefault();
        const form=new FormData(e.currentTarget);
        run("profile",{id:team.id,college:form.get("college"),sharing:form.has("share")});
      }}>
        <label>College visible to teammates (optional)<input name="college" maxLength={80} defaultValue={me?.college}/></label>
        <label><input style={{display:"inline",width:"auto",marginRight:8}} type="checkbox" name="share" defaultChecked={team.sharing}/>
          Share my latest subject with teammates from my next saved session</label>
        <button disabled={busy}>Save profile</button>
      </form>
    </details>
    {owner ? <details className={css.danger}><summary>Delete clan</summary>
      <p>Disbands the clan and removes the current score. Past wins and personal sessions stay intact.</p>
      <form onSubmit={e=>{
        e.preventDefault();
        run("delete",{id:team.id,confirmation:new FormData(e.currentTarget).get("confirmation")});
      }}>
        <label>Type {team.name} to confirm<input name="confirmation" required autoComplete="off"/></label>
        <button disabled={busy} type="submit">Permanently delete clan</button></form>
    </details> : <div className={css.actions}><button disabled={busy} onClick={()=>{
      if (confirm("Leave "+team.name+"? Your credited time stays with this clan.")) run("leave",{id:team.id});
    }}>Leave clan</button></div>}
  </section>;
}
