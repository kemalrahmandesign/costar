"use client";

import { useState } from "react";
import { LINKS } from "@/lib/links";
import type { Match } from "@/lib/match";
import { agentRows, type Question } from "@/lib/message";
import type { Draft, Sent } from "../Prototype";
import { Pill, RoundBack, Screen } from "./kit";

export function AgentSide({ match, draft, questions, sent, onBack, onRestart }: {
  match: Match;
  draft: Draft;
  questions: Question[];
  sent: Sent;
  onBack: () => void;
  onRestart: () => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [replied, setReplied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const l = match.listing;
  const first = draft.name.trim().split(" ")[0];
  const { fits, misses } = agentRows(match, draft.share);
  const kept = [!draft.share.budget && "max budget", !draft.share.others && "other homes"].filter(Boolean) as string[];

  return (
    <Screen dark>
      <div className="px-5 pb-8 pt-5">
        <RoundBack dark onBack={onBack} />
        <p className="mt-6 text-[15px] font-medium text-guess-bright">{l.agent.first}’s side</p>
        <h1 tabIndex={-1} className="mt-1 text-balance font-display text-[36px] font-medium leading-[1.05] tracking-[-0.03em]">
          {draft.share.tour ? `${first} wants to see it ${sent.day}.` : `${first} is interested in ${l.address}.`}
        </h1>
        <p className="mt-3 text-[#c5d7ea]">{l.address}. Reply to {draft.email}</p>

        <div className="mt-6 rounded-[28px] bg-white p-5 text-ink">
          {questions.length > 0 && (
            <ul className="space-y-5">
              {questions.map((q) => {
                const text = q.text[0].toUpperCase() + q.text.slice(1);
                return (
                  <li key={q.id}>
                    <label htmlFor={`a-${q.id}`} className="block text-balance font-display text-[20px] font-medium leading-tight">{text}</label>
                    {replied ? (
                      <p className="mt-1">{answers[q.id]?.trim() || <span className="text-quiet">Not answered yet</span>}</p>
                    ) : (
                      <input id={`a-${q.id}`} placeholder="Type a quick answer" value={answers[q.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} className="mt-1 h-12 w-full rounded-none border-b border-boulder bg-transparent placeholder:text-quiet" />
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {fits.length + misses.length > 0 && (
            <dl className={`grid grid-cols-2 gap-4 ${questions.length ? "mt-7" : ""}`}>
              {([["Fits", fits], ["Doesn’t", misses]] as const).map(([k, rows]) => (
                <div key={k}>
                  <dt className="text-[15px] text-quiet">{k}</dt>
                  {rows.length ? rows.map((r) => <dd key={r.id} className="font-medium">{r.title}</dd>) : <dd>Nothing noted</dd>}
                </div>
              ))}
            </dl>
          )}
          <details className="mt-5 border-t border-mercury pt-4">
            <summary className="cursor-pointer font-medium">{first}’s full message</summary>
            <p className="mt-2 whitespace-pre-wrap">{sent.message}</p>
          </details>
        </div>

        <div aria-live="polite" className="mt-4 grid gap-2">
          {draft.share.tour && (confirmed ? <p className="py-4 text-center font-medium">{sent.day} is confirmed.</p> : <Pill tone="next" onClick={() => setConfirmed(true)}>Confirm {sent.day}</Pill>)}
          {questions.length > 0 && (replied ? <p className="py-4 text-center font-medium">Answers sent to {first}.</p> : (
            <button disabled={!Object.values(answers).some((a) => a.trim())} onClick={() => setReplied(true)} className="min-h-14 rounded-full border border-white/50 font-medium outline-white disabled:border-white/25 disabled:text-[#c5d7ea]">Send answers</button>
          ))}
        </div>

        {kept.length > 0 && <p className="mt-5 text-pretty text-[#c5d7ea]">{l.agent.first} is never told that {first} kept these private: {kept.join(", ")}.</p>}
        <div className="mt-3 flex flex-wrap gap-x-6 font-medium underline underline-offset-4">
          <button onClick={onRestart} className="min-h-11 underline outline-white">Start over</button>
          <a href={LINKS.hero} className="flex min-h-11 items-center outline-white">Back to the home page</a>
        </div>
      </div>
    </Screen>
  );
}
