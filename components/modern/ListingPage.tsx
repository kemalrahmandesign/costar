"use client";

import { usd, type Match } from "@/lib/match";
import { Photo } from "../Photo";
import { Pill, RoundBack, Screen } from "./kit";

export function ListingPage({ match: m, onBack, onAsk }: { match: Match; onBack: () => void; onAsk: () => void }) {
  const l = m.listing;
  const open = m.rows.filter((r) => r.verdict !== "match").sort((a, b) => (a.verdict === "miss" ? 0 : 1) - (b.verdict === "miss" ? 0 : 1));
  const fits = m.rows.filter((r) => r.verdict === "match");
  return (
    <Screen footer={<Pill tone="next" onClick={onAsk}>Ask {l.agent.first}, the listing agent</Pill>}>
      <div className="relative">
        <Photo id={l.id} className="h-[400px]" />
        <div className="absolute left-5 top-5"><RoundBack onBack={onBack} /></div>
      </div>
      <div className="relative -mt-8 rounded-t-[32px] bg-white px-5 pb-8 pt-7">
        <h1 tabIndex={-1} className="font-display text-[40px] font-medium leading-none tracking-[-0.03em]">
          <span className="sr-only">{l.address}, </span>{usd(l.price)}
        </h1>
        <p className="mt-2">{l.address}, {l.area}</p>
        <p className="text-quiet">{l.beds} beds, {l.baths} baths, {l.sqft.toLocaleString("en-US")} sq ft</p>

        {m.rows.length > 0 && (
          <section aria-labelledby="fit" className="mt-9">
            <h2 id="fit" className="text-[15px] font-medium text-quiet">
              {m.mustTotal ? `Fits ${m.mustMatched} of your ${m.mustTotal} must-haves` : "Against what you asked for"}
            </h2>
            <ul>
              {open.map((r) => (
                <li key={r.id} className="border-b border-mercury py-5">
                  <p className={`text-balance font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em] ${r.verdict === "ask" ? "text-guess" : ""}`}>{r.title}{r.verdict === "miss" && "."}</p>
                  <p className="mt-1">{r.note}{r.note && "."}{r.priority === "nice" && " This is a nice to have."}</p>
                </li>
              ))}
            </ul>
            {fits.length > 0 && (
              <p className="pt-5 text-[19px] leading-snug">
                <span className="font-medium">It has </span>
                {fits.map((r, i) => (
                  <span key={r.id}>{i > 0 && (i === fits.length - 1 ? " and " : ", ")}{fit(r.id, r.title, r.note)}</span>
                ))}.
              </p>
            )}
          </section>
        )}

        <section aria-labelledby="about-m" className="mt-10">
          <h2 id="about-m" className="font-display text-[22px] font-medium tracking-[-0.01em]">The home</h2>
          <p className="mt-2 text-pretty">{l.about}</p>
          <dl className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
            {l.details.map(([k, v]) => (
              <div key={k}><dt className="text-[15px] text-quiet">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-6 text-[15px] text-quiet">Listed by {l.agent.name}, {l.agent.firm}</p>
        </section>
      </div>
    </Screen>
  );
}

function fit(id: string, title: string, note?: string) {
  if (id === "type") return "the right type, a house";
  if (id === "price") return `a price ${note}`;
  if (id === "metro") return `a ${title.replace("Metro", "the Metro")}`;
  if (id === "garage" || id === "office") return `a ${title.toLowerCase()}`;
  return title;
}
