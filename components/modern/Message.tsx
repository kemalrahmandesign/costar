"use client";

import { useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import type { Settings } from "@/lib/data";
import type { Match } from "@/lib/match";
import { questionsFor, type Share } from "@/lib/message";
import { tourDays } from "@/lib/tour";
import { autoParts, type Draft, type Sent } from "../Prototype";
import { Pill, RoundBack, Screen } from "./kit";

type Item = { key: string; label: string; on: boolean; why?: string; toggle: () => void };

export function Message({ match, settings, draft, setDraft, onBack, onSend }: {
  match: Match;
  settings: Settings;
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
  onBack: () => void;
  onSend: (s: Sent) => void;
}) {
  const [days] = useState(tourDays);
  const [editing, setEditing] = useState(false);
  const agent = match.listing.agent;
  const { share } = draft;
  const day = days[draft.day];
  const parts = autoParts(match, draft, settings, day.long);
  const auto = parts.map((p) => p.text).join(" ");
  const message = draft.edited ?? auto;
  const update = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const flip = (k: keyof Share) => () => update({ share: { ...share, [k]: !share[k] } });

  const items: Item[] = [
    { key: "looking", label: "What I need", on: share.looking, toggle: flip("looking") },
    ...questionsFor(match).map((q) => {
      const on = share.questions && !draft.dropped.includes(q.id);
      return {
        key: q.id,
        label: `${q.id[0].toUpperCase()}${q.id.slice(1)} question`,
        on,
        toggle: () =>
          update({
            share: { ...share, questions: true },
            dropped: on ? [...draft.dropped, q.id] : draft.dropped.filter((d) => d !== q.id),
          }),
      };
    }),
    { key: "budget", label: "Max budget", on: share.budget, why: `${agent.first} works for the seller. Your max helps them, not you.`, toggle: flip("budget") },
    { key: "others", label: "Other homes I like", on: share.others, toggle: flip("others") },
  ];
  const ready = message.trim() && /\S+@\S+\.\S+/.test(draft.email) && draft.name.trim();

  return (
    <Screen footer={<Pill tone="next" disabled={!ready} onClick={() => onSend({ message, day: day.long })}>Send to {agent.first}</Pill>}>
      <div className="px-5 pb-8 pt-5">
        <RoundBack onBack={onBack} />
        <h1 tabIndex={-1} className="mt-6 text-[15px] font-medium text-quiet">To {agent.name}, listing agent</h1>

        {editing || draft.edited !== null ? (
          <div className="mt-2 grid font-display text-[23px] font-medium leading-[1.32] tracking-[-0.015em]">
            <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre-wrap break-words">{message + " "}</span>
            <textarea id="msg-modern" aria-label={`Message to ${agent.first}`} autoFocus={editing} value={message} onChange={(e) => update({ edited: e.target.value })} className="col-start-1 row-start-1 resize-none bg-transparent" />
          </div>
        ) : (
          <p id="msg-modern" aria-live="polite" className="mt-2 font-display text-[23px] font-medium leading-[1.32] tracking-[-0.015em]">
            {parts.map((p) => <span key={p.id + p.text} className="part-in">{p.text} </span>)}
          </p>
        )}
        {draft.edited !== null ? (
          <p className="mt-2 text-[15px] text-quiet">
            Your wording is kept.{" "}
            <button onClick={() => { update({ edited: null }); setEditing(false); }} className="min-h-11 font-medium text-ink underline underline-offset-4">Use the draft again</button>
          </p>
        ) : (
          !editing && <button onClick={() => setEditing(true)} className="mt-1 min-h-11 font-medium underline underline-offset-4">Edit the words</button>
        )}

        <h2 className="mt-7 font-medium">When can you visit?</h2>
        <div role="group" aria-label="Tour day" className="mt-2 flex gap-2">
          {days.map((d, i) => {
            const on = share.tour && draft.day === i;
            return (
              <button key={d.long} aria-pressed={on} aria-label={`${d.long}, ${d.date}`} onClick={() => update({ day: i, share: { ...share, tour: true } })} className={`min-h-[60px] flex-1 rounded-[18px] leading-tight transition-colors ${on ? "bg-ink text-white" : "bg-mist"}`}>
                <span className="block font-medium">{d.short}</span>
                <span className="block text-[14px]">{d.date}</span>
              </button>
            );
          })}
          <button aria-pressed={!share.tour} onClick={() => update({ share: { ...share, tour: false } })} className={`min-h-[60px] flex-1 rounded-[18px] font-medium transition-colors ${!share.tour ? "bg-ink text-white" : "bg-mist"}`}>Not yet</button>
        </div>

        <Zones agent={agent.first} items={items} locked={draft.edited !== null} />

        <div className="mt-8 grid grid-cols-2 gap-4">
          {([["name", "Your name", "text"], ["email", "Replies go to", "email"]] as const).map(([k, label, type]) => (
            <label key={k} className="block">
              <span className="text-[15px] text-quiet">{label}</span>
              <input type={type} autoComplete="off" value={draft[k]} onChange={(e) => update({ [k]: e.target.value })} className="h-11 w-full border-b border-boulder bg-transparent font-medium" />
            </label>
          ))}
        </div>
      </div>
    </Screen>
  );
}

/** Two places a fact can live. Tapping one moves it across, so the split is always visible. */
function Zones({ agent, items, locked }: { agent: string; items: Item[]; locked: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const last = useRef(new Map<string, DOMRect>());
  const state = items.map((i) => i.key + i.on).join();

  useLayoutEffect(() => {
    const el = root.current!;
    const k = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Compare positions inside the block, so page scroll does not look like movement.
    const base = el.getBoundingClientRect();
    el.querySelectorAll<HTMLElement>("[data-item]").forEach((n) => {
      const r = n.getBoundingClientRect();
      const now = new DOMRect(r.left - base.left, r.top - base.top, r.width, r.height);
      const was = last.current.get(n.dataset.item!);
      last.current.set(n.dataset.item!, now);
      if (!was || calm || (was.x === now.x && was.y === now.y)) return;
      n.animate([{ transform: `translate(${(was.x - now.x) / k}px, ${(was.y - now.y) / k}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    });
  }, [state]);

  const zone = (on: boolean) => {
    const list = items.filter((i) => i.on === on);
    return (
      <>
        <ul className="mt-3 flex flex-wrap gap-2">
          {list.map((i) => (
            <li key={i.key} data-item={i.key}>
              <button role="switch" aria-checked={i.on} aria-label={`Share ${i.label}`} onClick={i.toggle} className={`min-h-11 rounded-full px-4 font-medium ${on ? "bg-white text-ink" : "bg-ink text-white"}`}>
                {i.label}
              </button>
            </li>
          ))}
          {!list.length && <li className="flex min-h-11 items-center text-quiet">Nothing</li>}
        </ul>
        {!on && list.filter((i) => i.why).map((i) => <p key={i.key} className="mt-3 text-pretty text-[15px]">{i.why}</p>)}
      </>
    );
  };
  return (
    <div ref={root} className="mt-8 overflow-hidden rounded-[28px]">
      <section aria-labelledby="sees" className="bg-mist p-5">
        <h2 id="sees" className="font-medium">{agent} sees</h2>
        {zone(true)}
      </section>
      <section aria-labelledby="stays" className="border border-t-0 border-mercury p-5 rounded-b-[28px]">
        <h2 id="stays" className="font-medium">Stays with you</h2>
        {zone(false)}
        <p className="mt-3 text-[15px] text-quiet">{locked ? "You edited the message, so check your own words too." : "Tap one to move it across."}</p>
      </section>
    </div>
  );
}
