"use client";

import { usd, type Match, type Verdict } from "@/lib/match";
import { Photo } from "./Photo";
import { AiMark, PrimaryButton, ScoreBar, scoreText, Shell, VerdictDot } from "./ui";

const ORDER: Record<Verdict, number> = { miss: 0, ask: 1, match: 2 };

export function ListingScreen({ match, onBack, onAsk }: { match: Match; onBack: () => void; onAsk: () => void }) {
  const l = match.listing;
  const rows = [...match.rows].sort((a, b) => ORDER[a.verdict] - ORDER[b.verdict]);
  return (
    <Shell title={<span className="truncate">{l.address}</span>} onBack={onBack} footer={<PrimaryButton onClick={onAsk}>Ask the listing agent</PrimaryButton>}>
      <Photo id={l.id} className="h-60" />
      <div className="px-4 py-4">
        <h1 tabIndex={-1} className="text-xl font-medium">{l.address}</h1>
        <p className="text-charcoal">{l.area}</p>
        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="text-2xl font-medium">{usd(l.price)}</p>
          <dl className="flex gap-4 text-center">
            {[[l.beds, "Beds"], [l.baths, "Baths"], [l.sqft.toLocaleString("en-US"), "Sq Ft"]].map(([v, k]) => (
              <div key={k} className="flex flex-col-reverse">
                <dt className="text-sm text-charcoal">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {rows.length > 0 && (
        <section aria-labelledby="matters" className="ai-border mx-4 rounded-card p-4 shadow-card">
          <h2 id="matters" className="flex items-center gap-2 text-lg font-medium"><AiMark /> What matters to you</h2>
          <p className="mt-1 text-charcoal">{scoreText(match)}</p>
          <div className="mt-2"><ScoreBar match={match} /></div>
          <ul className="mt-2 divide-y divide-mercury">
            {rows.map((r) => (
              <li key={r.id} className="flex gap-3 py-2.5">
                <VerdictDot verdict={r.verdict} />
                <span>
                  <span className="block font-normal">{r.title}{r.priority === "nice" && <span className="font-light text-charcoal"> (nice to have)</span>}</span>
                  {r.note && <span className="block text-sm text-charcoal">{r.note}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="hl" className="px-4 pt-6">
        <h2 id="hl" className="text-lg font-medium">Highlights</h2>
        <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2">
          {l.highlights.map((h) => <li key={h} className="border-l-2 border-alto pl-3">{h}</li>)}
        </ul>
      </section>
      <section aria-labelledby="about" className="px-4 pt-6">
        <h2 id="about" className="text-lg font-medium">About This Home</h2>
        <p className="mt-2">{l.about}</p>
      </section>
      <section aria-labelledby="facts" className="px-4 py-6">
        <h2 id="facts" className="text-lg font-medium">Home Details</h2>
        <dl className="mt-1 divide-y divide-mercury">
          {l.details.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-charcoal">{k}</dt><dd className="text-right font-normal">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-charcoal">Listed by {l.agent.name}, {l.agent.firm}</p>
      </section>
    </Shell>
  );
}
