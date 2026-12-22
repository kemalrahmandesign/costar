"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import type { Settings } from "@/lib/data";
import type { Match } from "@/lib/match";
import { questionsFor, type Share } from "@/lib/message";
import { tourDays } from "@/lib/tour";
import { autoMessage, type Draft, type Sent } from "./Prototype";
import { AiMark, Icon, PrimaryButton, Shell, Switch } from "./ui";

export function BriefScreen({ match, settings, draft, setDraft, onBack, onSend }: {
  match: Match;
  settings: Settings;
  draft: Draft;
  setDraft: Dispatch<SetStateAction<Draft>>;
  onBack: () => void;
  onSend: (s: Sent) => void;
}) {
  const [days] = useState(tourDays);
  const agent = match.listing.agent;
  const { share } = draft;
  const all = questionsFor(match);
  const auto = autoMessage(match, draft, settings, days[draft.day].long);
  const message = draft.edited ?? auto;
  const update = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }));
  const toggle = (k: keyof Share) => (v: boolean) => update({ share: { ...share, [k]: v } });
  const ready = message.trim() && draft.name.trim() && /\S+@\S+\.\S+/.test(draft.email);

  return (
    <Shell
      title="Your brief"
      onBack={onBack}
      footer={<PrimaryButton disabled={!ready} onClick={() => onSend({ message, day: days[draft.day].long })}>Send to {agent.first}</PrimaryButton>}
    >
      <div className="px-4 pt-4">
        <h1 tabIndex={-1} className="text-xl font-medium">Message {agent.name}</h1>
        <p className="text-charcoal">Listing agent for {match.listing.address}</p>
      </div>

      <div className="px-4 pt-4">
        <div className="flex items-center gap-2">
          <AiMark size={18} />
          <label htmlFor="msg" className="font-normal">{draft.edited === null ? "Drafted from your search" : "Edited by you"}</label>
        </div>
        <div className="ai-border relative mt-2 overflow-hidden rounded-card">
          <span key={auto} aria-hidden className="writing-bar ai-bar absolute inset-x-0 top-0 h-1" />
          <div className="grid">
            {/* Mirror text so the box grows with the message. */}
            <span aria-hidden className="invisible col-start-1 row-start-1 whitespace-pre-wrap break-words p-3">{message + " "}</span>
            <textarea
              id="msg"
              value={message}
              onChange={(e) => update({ edited: e.target.value })}
              className="col-start-1 row-start-1 min-h-32 resize-none bg-transparent p-3"
            />
          </div>
        </div>
        <p className="mt-1 text-sm text-charcoal">
          {draft.edited === null ? (
            "Edit anything. Nothing sends until you tap Send."
          ) : (
            <>Your wording is kept, so the choices below no longer change it.{" "}
              <button onClick={() => update({ edited: null })} className="font-normal text-secondary underline underline-offset-2">Use the draft again</button>
            </>
          )}
        </p>
      </div>

      <section aria-labelledby="share" className="mt-5 border-t-8 border-concrete px-4 pt-4">
        <h2 id="share" className="text-lg font-medium">What {agent.first} will see</h2>
        <div className="divide-y divide-mercury">
          <Switch on={share.looking} onChange={toggle("looking")} label="What I’m looking for" />
          <div>
            <Switch on={share.questions && all.length > 0} onChange={toggle("questions")} label="My questions" hint={all.length ? undefined : "No open questions for this home"} />
            {share.questions && all.length > 0 && (
              <ul className="pb-2">
                {all.map((q) => {
                  const on = !draft.dropped.includes(q.id);
                  return (
                    <li key={q.id}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1">
                        <input type="checkbox" checked={on} onChange={() => update({ dropped: on ? [...draft.dropped, q.id] : draft.dropped.filter((d) => d !== q.id) })} className="size-5 shrink-0 accent-secondary" />
                        <span>{q.text[0].toUpperCase() + q.text.slice(1)}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <div>
            <Switch on={share.tour} onChange={toggle("tour")} label="Tour day" />
            {share.tour && (
              <div role="group" aria-label="Tour day" className="flex gap-2 pb-3">
                {days.map((d, i) => (
                  <button key={d.long} aria-pressed={draft.day === i} aria-label={`${d.long}, ${d.date}`} onClick={() => update({ day: i })} className={`h-14 flex-1 rounded-button border leading-tight ${draft.day === i ? "border-secondary bg-secondary text-white" : "border-boulder bg-white"}`}>
                    <span className="block font-medium">{d.short}</span>
                    <span className="block text-sm font-normal">{d.date}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Switch on={share.budget} onChange={toggle("budget")} label="Max budget" hint={share.budget ? `${agent.first} can use this when negotiating for the seller` : `Off because ${agent.first} represents the seller`} />
          <Switch on={share.others} onChange={toggle("others")} label="Other homes I’m considering" />
        </div>
      </section>

      <section aria-labelledby="you" className="border-t-8 border-concrete px-4 py-4">
        <h2 id="you" className="text-lg font-medium">Where {agent.first} can reply</h2>
        <div className="mt-2 grid gap-3">
          {([["name", "Name", "text"], ["email", "Email", "email"]] as const).map(([k, label, type]) => (
            <label key={k} className="block">
              <span className="text-sm font-normal">{label}</span>
              <input type={type} autoComplete="off" value={draft[k]} onChange={(e) => update({ [k]: e.target.value })} className="mt-1 h-12 w-full rounded-card border border-boulder px-3" />
            </label>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm text-charcoal"><Icon name="lock" size={16} /> Prototype. Nothing leaves this page.</p>
      </section>
    </Shell>
  );
}
