"use client";

import { useRef, useState, type RefObject } from "react";
import { CRITERIA, LISTINGS, SENTENCE, type Criterion, type Listing, type Needs, type Settings } from "@/lib/data";
import { chipLabel, rank, summary, usd, type Match } from "@/lib/match";
import { Photo } from "./Photo";
import { useHeardIntro } from "./useHeardIntro";
import { AiMark, Flag, Icon, ScoreBar, scoreText, Shell } from "./ui";

export type View = "today" | "brief";
type Props = {
  view: View;
  setView: (v: View) => void;
  ready: boolean;
  introPending: RefObject<boolean>;
  needs: Needs;
  settings: Settings;
  setNeeds: (n: Needs) => void;
  setSettings: (s: Settings) => void;
  onOpen: (id: Listing["id"]) => void;
};

export function HeardScreen({ view, setView, ready, introPending, needs, settings, setNeeds, setSettings, onOpen }: Props) {
  const root = useRef<HTMLDivElement>(null);
  useHeardIntro(root, ready && view === "brief", introPending);
  const [showHeld, setShowHeld] = useState(false);
  const { shown, heldBack } = rank(needs, settings);
  const removed = CRITERIA.filter((c) => needs[c.id].removed);
  const active = CRITERIA.filter((c) => !needs[c.id].removed);
  const patch = (id: Criterion["id"], p: Partial<Needs[Criterion["id"]]>) =>
    setNeeds({ ...needs, [id]: { ...needs[id], ...p } });

  return (
    <Shell
      title={<><AiMark /> Homes Ai</>}
      right={
        <div role="group" aria-label="Compare" className="mr-2 flex rounded-full bg-concrete p-1 text-sm">
          {(["today", "brief"] as const).map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`h-9 rounded-full px-3 font-normal ${view === v ? "bg-white shadow-card" : "text-charcoal"}`}>
              {v === "today" ? "Today" : "The Brief"}
            </button>
          ))}
        </div>
      }
    >
      <h1 tabIndex={-1} className="sr-only">Your search with Homes Ai</h1>
      <div ref={root} className="relative overflow-x-clip">
      <div className="px-4 pt-4">
        <p data-intro="sentence" className="ml-6 rounded-card bg-cultured p-3">
          <span className="sr-only">You said: </span>
          {SENTENCE.map((s, i) =>
            view === "brief" && s.heard && !needs[s.heard].removed ? (
              <span key={i} data-phrase={s.heard} className="border-b-2 border-secondary font-normal">{s.text}</span>
            ) : (
              <span key={i}>{s.text}</span>
            ),
          )}
        </p>
      </div>

      {view === "today" ? (
        <Today onOpenBrief={() => setView("brief")} />
      ) : (
        <>
          <section data-intro="panel" aria-labelledby="heard" className="ai-border mx-4 mt-3 rounded-card p-3 max-[350px]:mx-2 max-[350px]:p-2">
            <h2 id="heard" className="text-lg font-medium">Here’s what I heard</h2>
            <p className="text-sm text-charcoal">Tap Must or Nice to switch.</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {active.map((c) => (
                <Chip
                  key={c.id}
                  criterion={c}
                  needs={needs}
                  settings={settings}
                  onToggle={() => patch(c.id, { priority: needs[c.id].priority === "must" ? "nice" : "must" })}
                  onRemove={() => patch(c.id, { removed: true })}
                  onSettings={setSettings}
                />
              ))}
            </ul>
            {removed.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm">
                <span className="text-charcoal">Removed</span>
                {removed.map((c) => (
                  <button key={c.id} onClick={() => patch(c.id, { removed: false })} className="min-h-11 font-normal text-secondary underline underline-offset-2">
                    Add back {chipLabel(c.id, settings).toLowerCase().replace("metro", "Metro").replace("1.2m", "1.2M")}
                  </button>
                ))}
              </div>
            )}
          </section>

          <section data-intro="results" aria-label="Results" className="mt-4 bg-concrete px-4 pb-6 pt-4">
            <p aria-live="polite" className="text-lg font-medium leading-snug">
              {summary(shown, !needs.type.removed && needs.type.priority === "must")}
            </p>
            <ul className="mt-3 space-y-4">
              {shown.map((m) => <li key={m.listing.id}><ResultCard match={m} onOpen={onOpen} /></li>)}
            </ul>
            {heldBack.length > 0 && (
              <div className="mt-4">
                <button aria-expanded={showHeld} onClick={() => setShowHeld(!showHeld)} className="flex min-h-12 w-full items-center gap-3 rounded-card border border-alto bg-white p-3 text-left">
                  <span className="flex-1">
                    <span className="block font-normal">I left out {heldBack.length} condo</span>
                    <span className="block text-sm text-charcoal">You asked for a house. {scoreText(heldBack[0])} otherwise.</span>
                  </span>
                  <span className="font-normal text-secondary underline underline-offset-2">{showHeld ? "Hide" : "Show"}</span>
                </button>
                {showHeld && <div className="mt-4">{heldBack.map((m) => <ResultCard key={m.listing.id} match={m} onOpen={onOpen} />)}</div>}
              </div>
            )}
          </section>
        </>
      )}
      </div>
    </Shell>
  );
}

function Chip({ criterion: c, needs, settings, onToggle, onRemove, onSettings }: {
  criterion: Criterion;
  needs: Needs;
  settings: Settings;
  onToggle: () => void;
  onRemove: () => void;
  onSettings: (s: Settings) => void;
}) {
  const [open, setOpen] = useState(false);
  const must = needs[c.id].priority === "must";
  const adjustable = c.source === "guess";
  const guess = adjustable && !settings.confirmed.includes(c.id);
  const label = chipLabel(c.id, settings);
  const value = c.id === "metro" ? settings.metroMax : Number(settings.bedsExact);
  const set = (v: number) =>
    onSettings({
      ...settings,
      ...(c.id === "metro" ? { metroMax: v } : { bedsExact: v === 1 }),
      confirmed: [...new Set([...settings.confirmed, c.id])],
    });

  return (
    <li className={adjustable ? "w-full" : ""}>
      <div data-chip={c.id} className={`flex h-11 items-center rounded-full border bg-white ${guess ? "border-dashed border-secondary" : "border-secondary/40"}`}>
        <button role="switch" aria-checked={must} aria-label={`${label} is a must-have`} onClick={onToggle} className="grid h-full place-items-center rounded-full pl-1.5 pr-1.5">
          <span className={`grid h-7 w-11 place-items-center rounded-full text-sm font-normal ${must ? "bg-secondary text-white" : "border border-secondary text-secondary"}`}>{must ? "Must" : "Nice"}</span>
        </button>
        <span data-label className="whitespace-nowrap font-normal">{label}</span>
        {adjustable && (
          <button aria-expanded={open} aria-label={`Change ${label}${guess ? ". This is my guess." : ""}`} onClick={() => setOpen(!open)} className="ml-auto h-full whitespace-nowrap px-1 text-sm font-normal text-secondary">
            <span className="underline underline-offset-2">Change</span>
          </button>
        )}
        <button aria-label={`Remove ${label}`} onClick={onRemove} className="grid h-full w-8 shrink-0 place-items-center rounded-full text-charcoal">
          <Icon name="x" size={16} />
        </button>
      </div>
      {adjustable && (
        <p data-note={c.id} className="mt-1 pl-4 text-sm text-charcoal">
          {guess ? <><span className="font-normal text-black">My guess.</span> {c.why}</> : "You set this."}
        </p>
      )}
      {adjustable && open && (
        <div role="group" aria-label={`Options for ${label}`} className="mt-2 flex gap-2 pl-4">
          {c.options!.map((o) => (
            <button key={o.value} aria-pressed={value === o.value} onClick={() => set(o.value)} className={`h-11 flex-1 rounded-button border font-normal ${value === o.value ? "border-secondary bg-secondary text-white" : "border-boulder bg-white"}`}>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}

function CardFacts({ l }: { l: Listing }) {
  return (
    <>
      <span className="block text-lg font-medium">{usd(l.price)}</span>
      <span className="block font-normal">{l.beds} Beds &nbsp; {l.baths} Baths &nbsp; {l.sqft.toLocaleString("en-US")} Sq Ft</span>
      <span className="block text-charcoal">{l.address}, {l.area}</span>
    </>
  );
}

function ResultCard({ match: m, onOpen }: { match: Match; onOpen: (id: Listing["id"]) => void }) {
  const flags = m.rows
    .filter((r) => r.verdict !== "match")
    .sort((a, b) => Number(a.priority === "nice") - Number(b.priority === "nice") || Number(a.verdict === "ask") - Number(b.verdict === "ask"));
  return (
    <button onClick={() => onOpen(m.listing.id)} className="block w-full overflow-hidden rounded-card bg-white text-left shadow-card">
      <Photo id={m.listing.id} className="h-40" />
      <span className="block border-b border-mercury p-3">
        <span className="flex items-baseline justify-between gap-2">
          <span className="font-medium">{scoreText(m)}</span>
        </span>
        <span className="mt-1.5 block"><ScoreBar match={m} /></span>
        <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {flags.length ? flags.map((r) => <Flag key={r.id} row={r} />) : <span className="text-sm text-charcoal">Nothing missing</span>}
        </span>
      </span>
      <span className="block p-3"><CardFacts l={m.listing} /></span>
    </button>
  );
}

/** Recreates the behavior I saw in testing, with the same invented homes. */
function Today({ onOpenBrief }: { onOpenBrief: () => void }) {
  const order: Listing["id"][] = ["harlan", "tamsin", "larkmoor", "wendell"];
  return (
    <>
      <div className="flex items-center justify-between gap-3 px-4 py-4">
        <p>There are 4 properties.</p>
        <span className="relative grid size-11 place-items-center rounded-button border border-alto" role="img" aria-label="Filters icon with a badge showing 5">
          <Icon name="filters" />
          <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-secondary text-xs font-normal text-white">5</span>
        </span>
      </div>
      <div className="bg-concrete px-4 pb-6 pt-4">
        <p className="text-sm text-charcoal">
          Recreated from my signed-out desktop test on Dec 21, 2026, with invented homes. Nothing marks which must-haves each one misses.
        </p>
        <ul className="mt-3 space-y-4">
          {order.map((id) => {
            const l = LISTINGS.find((x) => x.id === id)!;
            return (
              <li key={id} className="overflow-hidden rounded-card bg-white shadow-card">
                <Photo id={l.id} className="h-40" />
                <div className="p-3"><CardFacts l={l} /></div>
              </li>
            );
          })}
        </ul>
        <button onClick={onOpenBrief} className="mt-4 h-12 w-full rounded-button border border-secondary bg-white font-medium text-secondary">See it with The Brief</button>
      </div>
    </>
  );
}
