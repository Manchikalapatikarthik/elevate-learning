import { type State, addSampleMember, deleteClan, removeMember, ownerId, roster, transfer } from "./model";
import { Crown, ChevronDown } from "lucide-react";
import RecentSession from "./RecentSession";
import { useState } from "react";
import css from "./clans.module.css";

type Props = {
  state: State;
  save: (next: State, notice: string) => void;
  duration: (minutes: number) => string;
};

export default function Members({state, save, duration}: Props) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const clan = state.clans[state.mine];
  const owner = ownerId(state) === 0;
  const members = roster(state);
  return <section className={css.card} id="members">
    <h2>Clan members</h2>
    <p>{clan.members}/50 · Select a name to view their sample profile.</p>
    {owner && <div className={css.manage}>
      <strong>You own {clan.name}</strong>
      <p>{members.length === 1
        ? "You need a second member before you can transfer ownership. Add a sample student to try it."
        : "To switch clans, open a teammate’s profile and transfer ownership. You will stay as a member."}</p>
      {members.length < 50 && <button onClick={() => save(addSampleMember(state),"Sample member added.")}>
        Add sample member
      </button>}
    </div>}
    <div className={css.list}>
      {members.map(m => <details open={expanded === m.id} key={state.mine + "-" + m.id}>
        <summary onClick={event => {
            event.preventDefault();
            setExpanded(expanded === m.id ? null : m.id);
          }}>
          <span className={css.initial}>{m.name[0]}</span>
          <span><strong>{m.name}</strong>
            <small>{m.owner && <Crown size={14} className={css.crown} />} {m.owner ? "Owner" : "Member"}</small>
          </span>
          <strong>{duration(m.minutes)}</strong><ChevronDown size={16} />
        </summary>
        <div className={css.bio}>
          <small>COLLEGE</small>{m.college}
          <small>RECENT SESSION</small>
          {m.id === 0 ? (expanded === 0 && <RecentSession />) : m.sampleSession + " (sample)"}
          <small>WEEKLY CONTRIBUTION</small>
          {duration(m.minutes)} · {clan.minutes ? (m.minutes*100/clan.minutes).toFixed(1) : 0}%
          <progress max={clan.minutes || 1} value={m.minutes} aria-label="Share of clan time" />
          {owner && m.id > 0 && <div className={css.actions}>
          <button onClick={() => {
            if (confirm("Transfer " + clan.name + " to " + m.name + "? You will become a regular member and lose owner controls.")) {
              save(transfer(state,m.id),m.name + " now owns " + clan.name + ". You can switch clans.");
            }
          }}>Transfer ownership</button>
          <button className={css.remove} type="button" onClick={() => {
            if (!confirm("Remove " + m.name + " from " + clan.name +
              "? Their earned time stays in this week’s clan total.")) return;
            save(removeMember(state,m.id), m.name + " was removed from " + clan.name + ".");
            setExpanded(null);
          }}>Remove member</button>
          </div>}
        </div>
      </details>)}
    </div>
    {!!clan.former && <p>Former members · {duration(clan.former)}</p>}
    {owner && <details className={css.danger}>
      <summary>Delete clan</summary>
      <p>This removes {clan.name} and its entire roster from the demo and weekly standings.
        Past wins and personal timer records stay intact. This cannot be undone.</p>
      <form onSubmit={event => {
        event.preventDefault();
        const input = String(new FormData(event.currentTarget).get("confirmation"));
        const next = deleteClan(state,input);
        if (next === state) {
          window.alert("Enter the exact clan name to confirm.");
          return;
        }
        save(next,clan.name + " was deleted.");
      }}>
        <label>Type <strong>{clan.name}</strong> to confirm
          <input name="confirmation" autoComplete="off" required />
        </label>
        <button type="submit">Permanently delete clan</button>
        <button type="button" onClick={event => {
          event.currentTarget.form?.reset();
          event.currentTarget.closest("details")?.removeAttribute("open");
        }}>Cancel</button>
      </form>
    </details>}
  </section>;
}
