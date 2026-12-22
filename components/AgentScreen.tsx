"use client";

import { LINKS } from "@/lib/links";
import { useState } from "react";
import { usd, type Match } from "@/lib/match";
import { agentRows, type Question } from "@/lib/message";
import type { Draft, Sent } from "./Prototype";
import { Icon, PrimaryButton, SecondaryButton, Shell, VerdictDot } from "./ui";

export function AgentScreen({ match, draft, questions, sent, onBack, onRestart }: {
  match: Match;
  draft: Draft;
  questions: Question[];
  sent: Sent;
  onBack: () => void;
  onRestart: () => void;
}) {
  const [answering, setAnswering] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [replied, setReplied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const l = match.listing;
  const { share } = draft;
  const { fits, misses } = agentRows(match, share);
  const first = draft.name.trim().split(" ")[0];
  const held = [!share.budget && "max budget", !share.others && "other homes", !share.looking && "search needs", !share.questions && "questions", !share.tour && "tour day"].filter(Boolean) as string[];

  return (
    <Shell title={`What ${l.agent.first} gets`} onBack={onBack}>
      <div className="min-h-full bg-concrete px-4 pb-6 pt-4">
        <h1 tabIndex={-1} className="text-xl font-medium">Sent. Here’s the other side.</h1>
        <p className="text-charcoal">{l.agent.first} opens this instead of &quot;Is this home still available?&quot;</p>

        <article className="mt-4 rounded-card bg-white p-4 shadow-card">
          <p className="text-sm text-charcoal">New buyer for {l.address}, {usd(l.price)}</p>
          <h2 className="mt-1 text-2xl font-medium">{draft.name}</h2>
          <p className="text-charcoal">{draft.email}</p>
          {share.tour && (
            <p className="mt-3 flex items-center gap-2 rounded-card bg-cultured p-3 font-normal"><Icon name="calendar" /> Wants to tour {sent.day}</p>
          )}

          {questions.length > 0 && (
            <section className="mt-4">
              <h3 className="font-medium">{questions.length === 1 ? "1 question" : `${questions.length} questions`}</h3>
              <ol className="mt-1 space-y-2">
                {questions.map((q, i) => {
                  const text = q.text[0].toUpperCase() + q.text.slice(1);
                  return (
                    <li key={q.id} className="flex gap-2">
                      <span className="w-4 font-medium">{i + 1}.</span>
                      <span className="flex-1">
                        {text}
                        {answering && !replied && (
                          <input aria-label={`Answer: ${text}`} autoFocus={i === 0} value={answers[q.id] ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} className="mt-1 h-11 w-full rounded-card border border-boulder px-3" />
                        )}
                        {replied && answers[q.id]?.trim() && <span className="mt-0.5 block font-normal text-secondary">{answers[q.id]}</span>}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {fits.length + misses.length > 0 && (
            <section className="mt-4 grid grid-cols-2 gap-4 border-t border-mercury pt-3">
              {([["What fits", fits], ["What doesn’t", misses]] as const).map(([title, rows]) => (
                <div key={title}>
                  <h3 className="font-medium">{title}</h3>
                  <ul className="mt-1 space-y-1.5">
                    {rows.map((r) => <li key={r.id} className="flex gap-2"><VerdictDot verdict={r.verdict} /><span>{r.title}</span></li>)}
                    {!rows.length && <li className="text-charcoal">Nothing noted</li>}
                  </ul>
                </div>
              ))}
            </section>
          )}

          <details className="mt-4 border-t border-mercury pt-3">
            <summary className="cursor-pointer font-normal text-secondary">Read {first}’s full message</summary>
            <p className="mt-2 whitespace-pre-wrap">{sent.message}</p>
          </details>

          <div className="mt-4 grid gap-2" aria-live="polite">
            {replied ? (
              <p className="flex h-12 items-center justify-center gap-2 font-normal text-green"><Icon name="check" /> Answers sent to {first}</p>
            ) : questions.length > 0 ? (
              <PrimaryButton disabled={answering && !Object.values(answers).some((a) => a.trim())} onClick={() => (answering ? setReplied(true) : setAnswering(true))}>
                {answering ? "Send answers" : questions.length === 1 ? "Answer question" : "Answer questions"}
              </PrimaryButton>
            ) : null}
            {share.tour &&
              (confirmed ? (
                <p className="flex h-12 items-center justify-center gap-2 font-normal text-green"><Icon name="check" /> {sent.day} confirmed</p>
              ) : (
                <SecondaryButton onClick={() => setConfirmed(true)}>Confirm {sent.day}</SecondaryButton>
              ))}
          </div>
        </article>

        {held.length > 0 && (
          <p className="mt-4 flex gap-2 text-charcoal">
            <Icon name="lock" className="mt-0.5" />
            <span>{l.agent.first} is not shown, or told about, what you kept private: {held.join(", ")}.</span>
          </p>
        )}
        <button onClick={onRestart} className="mt-4 h-12 w-full font-medium text-secondary underline underline-offset-4">Start over</button>
        <a href={LINKS.hero} className="flex h-12 items-center justify-center font-medium text-secondary underline underline-offset-4">Back to the home page</a>
      </div>
    </Shell>
  );
}
