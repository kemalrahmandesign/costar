"use client";

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { CRITERIA, SENTENCE, type CriterionId, type Listing, type Needs, type Settings } from "@/lib/data";
import { LINKS } from "@/lib/links";
import { chipLabel, rank, summary, usd, verdictLine, type Match } from "@/lib/match";
import { Photo } from "../Photo";
import { Icon } from "../ui";
import { Choice, Pill, Screen, Sheet } from "./kit";

type Props = {
  ready: boolean;
  introPending: RefObject<boolean>;
  needs: Needs;
  settings: Settings;
  setNeeds: (n: Needs) => void;
  setSettings: (s: Settings) => void;
  onOpen: (id: Listing["id"]) => void;
};

export function Heard({ ready, introPending, needs, settings, setNeeds, setSettings, onOpen }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState<CriterionId | null>(null);
  const [showHeld, setShowHeld] = useState(false);
  useSentenceIntro(root, ready, introPending);

  const { shown, heldBack } = rank(needs, settings);
  const headline = summary(shown, !needs.type.removed && needs.type.priority === "must");
  const removed = CRITERIA.filter((c) => needs[c.id].removed);
  const guesses = CRITERIA.filter((c) => c.source === "guess" && !needs[c.id].removed && !settings.confirmed.includes(c.id));
  const patch = (id: CriterionId, p: Partial<Needs[CriterionId]>) => setNeeds({ ...needs, [id]: { ...needs[id], ...p } });
  const [best, ...rest] = shown;

  return (
    <Screen
      overlay={
        editing && (
          <EditSheet
            id={editing}
            needs={needs}
            settings={settings}
            effect={headline}
            onPriority={(priority) => patch(editing, { priority })}
            onSettings={setSettings}
            onRemove={() => {
              patch(editing, { removed: true });
              setEditing(null);
            }}
            onClose={() => setEditing(null)}
          />
        )
      }
    >
      <div ref={root} className="overflow-x-clip px-5 pb-8 pt-7">
        <a href={LINKS.hero} className="-ml-1.5 -mt-3 mb-3 flex min-h-11 w-fit items-center gap-0.5 text-[15px] font-medium hover:underline hover:underline-offset-4 framed:hidden"><Icon name="back" size={20} />Home page</a>
        <h1 tabIndex={-1} className="text-[15px] font-medium text-quiet">Homes Ai heard</h1>

        <div className="relative mt-3 font-display text-[29px] font-medium leading-[1.3] tracking-[-0.02em]">
          <p aria-hidden data-raw className="pointer-events-none absolute inset-x-0 top-0">
            {SENTENCE.map((s, i) => (
              <span key={i} data-from={s.heard} className={`opacity-0 ${s.heard ? "inline-block" : "text-quiet"}`}>{s.text}</span>
            ))}
          </p>
          <Brief needs={needs} settings={settings} onEdit={setEditing} />
        </div>

        <div data-late className="mt-4 text-[15px]">
          {guesses.length > 0 ? (
            <p className="text-balance">Highlighted words are my guesses. Tap one to change it.</p>
          ) : (
            <p className="text-quiet">Tap anything to change it.</p>
          )}
          {removed.length > 0 && (
            <p className="mt-1 flex flex-wrap gap-x-4">
              {removed.map((c) => (
                <button key={c.id} onClick={() => patch(c.id, { removed: false })} className="min-h-11 font-medium underline underline-offset-4">
                  Add back {chipLabel(c.id, settings).toLowerCase().replace("metro", "Metro").replace("1.2m", "1.2M")}
                </button>
              ))}
            </p>
          )}
        </div>

        <section data-late aria-label="Results" className="mt-9">
          <h2 aria-live="polite" className="text-balance font-display text-[24px] font-medium leading-[1.15] tracking-[-0.02em]">{headline}</h2>
          {best && <BestCard match={best} onOpen={onOpen} />}
          <ul className="mt-6 space-y-5">
            {rest.map((m) => <li key={m.listing.id}><SmallCard match={m} onOpen={onOpen} /></li>)}
          </ul>
          {heldBack.length > 0 && (
            <div className="mt-8 rounded-[24px] bg-mist p-5">
              <p>One condo fits {heldBack[0].mustMatched} of {heldBack[0].mustTotal}. I left it out because you asked for a house.</p>
              <button aria-expanded={showHeld} onClick={() => setShowHeld(!showHeld)} className="mt-1 min-h-11 font-medium underline underline-offset-4">
                {showHeld ? "Hide it" : "Show it anyway"}
              </button>
              {showHeld && <div className="mt-3">{heldBack.map((m) => <SmallCard key={m.listing.id} match={m} onOpen={onOpen} />)}</div>}
            </div>
          )}
        </section>
      </div>
    </Screen>
  );
}

/** The filters, written as the sentence they came from. */
function Brief({ needs, settings, onEdit }: { needs: Needs; settings: Settings; onEdit: (id: CriterionId) => void }) {
  const on = (id: CriterionId) => !needs[id].removed;
  const token = (id: CriterionId, text: string) => {
    const guess = CRITERIA.find((c) => c.id === id)!.source === "guess" && !settings.confirmed.includes(id);
    const nice = needs[id].priority === "nice";
    return (
      <span key={id}>
        <button
          data-token={id}
          onClick={() => onEdit(id)}
          aria-label={`${text}. ${nice ? "Nice to have" : "Must have"}${guess ? ", my guess" : ""}. Change`}
          className={`rounded-md underline decoration-2 underline-offset-[6px] transition-colors hover:bg-mist ${guess ? "-mx-1 bg-sky px-1 decoration-dashed" : nice ? "decoration-alto" : ""}`}
        >
          {text}
        </button>
        {nice && " if possible"}
      </span>
    );
  };
  const list = (items: ReactNode[]) =>
    items.flatMap((x, i) => [i === 0 ? "" : i === items.length - 1 ? " and " : ", ", x]);

  const withs = [
    on("beds") && token("beds", settings.bedsExact ? "exactly 3 beds" : "3 or more beds"),
    on("garage") && <span key="g">a {token("garage", "garage")}</span>,
    on("office") && <span key="o">a {token("office", "home office")}</span>,
  ].filter(Boolean) as ReactNode[];

  return (
    <p data-brief className="text-quiet [&_button]:text-ink">
      {on("type") ? <>A {token("type", "house")}</> : "Any home"} in Arlington
      {withs.length > 0 && <> with {list(withs)}</>}
      {on("price") && <>, {token("price", "under $1.2M")}</>}
      {on("metro") && <>, a {token("metro", `${settings.metroMax} min walk`)} from the Metro</>}.
    </p>
  );
}

function EditSheet({ id, needs, settings, effect, onPriority, onSettings, onRemove, onClose }: {
  id: CriterionId;
  needs: Needs;
  settings: Settings;
  effect: string;
  onPriority: (p: "must" | "nice") => void;
  onSettings: (s: Settings) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const c = CRITERIA.find((x) => x.id === id)!;
  const label = chipLabel(id, settings);
  const guess = c.source === "guess" && !settings.confirmed.includes(id);
  const value = id === "metro" ? settings.metroMax : Number(settings.bedsExact);
  return (
    <Sheet label={`Change ${label}`} onClose={onClose}>
      <p className="font-display text-[26px] font-medium tracking-[-0.02em]">{label}</p>
      <p className={guess ? "text-guess" : "text-quiet"}>{c.source === "said" ? `${c.why}.` : guess ? c.why : "You set this."}</p>
      <div className="mt-5 grid gap-3">
        {c.options && (
          <Choice
            label={`Options for ${label}`}
            options={c.options}
            value={value}
            onChange={(v) => onSettings({ ...settings, ...(id === "metro" ? { metroMax: v } : { bedsExact: v === 1 }), confirmed: [...new Set([...settings.confirmed, id])] })}
          />
        )}
        <Choice label="How much it matters" options={[{ value: "must", label: "Must have" }, { value: "nice", label: "Nice to have" }]} value={needs[id].priority} onChange={onPriority} />
      </div>
      <p aria-live="polite" className="mt-5 min-h-12 text-balance font-medium leading-snug">{effect}</p>
      <Pill onClick={onClose} className="mt-4">Done</Pill>
      <button onClick={onRemove} className="mt-1 min-h-11 w-full font-medium underline underline-offset-4">Remove from search</button>
    </Sheet>
  );
}

const facts = (m: Match) => `${m.listing.beds} beds, ${m.listing.baths} baths, ${m.listing.metroMin} min to the Metro`;

function BestCard({ match: m, onOpen }: { match: Match; onOpen: Props["onOpen"] }) {
  return (
    <button onClick={() => onOpen(m.listing.id)} className="group relative mt-4 block h-[420px] w-full overflow-hidden rounded-[32px] text-left text-white">
      <Photo id={m.listing.id} className="absolute inset-0 h-full transition-transform duration-700 group-hover:scale-[1.03]" />
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent p-5 pt-28">
        <span className="block text-balance font-display text-[28px] font-medium leading-[1.08] tracking-[-0.02em]">{verdictLine(m)}</span>
        {m.mustTotal > 0 && <span className="mt-2 block text-[15px]">Fits {m.mustMatched} of {m.mustTotal} must-haves</span>}
        <span className="mt-3 flex items-baseline justify-between gap-3">
          <span className="text-[19px] font-medium">{usd(m.listing.price)}</span>
          <span className="text-[15px]">{m.listing.beds} beds, {m.listing.metroMin} min walk</span>
        </span>
      </span>
    </button>
  );
}

function SmallCard({ match: m, onOpen }: { match: Match; onOpen: Props["onOpen"] }) {
  return (
    <button onClick={() => onOpen(m.listing.id)} className="flex w-full gap-4 text-left">
      <Photo id={m.listing.id} className="h-[104px] !w-[104px] shrink-0 rounded-[20px]" />
      <span className="self-center">
        <span className="block text-balance font-display text-[18px] font-medium leading-tight">{verdictLine(m)}</span>
        <span className="mt-1 block font-medium">{usd(m.listing.price)}</span>
        <span className="block text-[15px] text-quiet">{facts(m)}</span>
      </span>
    </button>
  );
}

/**
 * The raw sentence turns into the brief: filler words fall away and the needs
 * slide into place. Skippable with any tap or key, off under reduced motion.
 */
function useSentenceIntro(root: RefObject<HTMLElement | null>, active: boolean, pending: RefObject<boolean>) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!active || !pending.current || !el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pending.current = false;
      return;
    }
    const k = el.getBoundingClientRect().width / el.offsetWidth || 1;
    const running: Animation[] = [];
    const run = (n: Element, f: Keyframe[], delay: number, duration: number, easing = "ease-out") =>
      running.push(n.animate(f, { delay, duration, easing, fill: "backwards" }));

    const HOLD = 1500;
    el.querySelectorAll("[data-raw] > span").forEach((n) => {
      const id = (n as HTMLElement).dataset.from;
      if (!id) {
        run(n, [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.72 }, { opacity: 0 }], 0, HOLD);
        return;
      }
      const to = el.querySelector(`[data-token="${id}"]`);
      if (!to) return;
      const a = n.getBoundingClientRect();
      const b = to.getBoundingClientRect();
      const late = CRITERIA.find((c) => c.id === id)!.source === "guess" ? 420 : 0;
      const move = `translate(${(b.left - a.left) / k}px, ${(b.top - a.top) / k}px)`;
      const total = HOLD + 760 + late;
      const at = (t: number) => t / total;
      run(n, [
        { opacity: 0, transform: "none" },
        { opacity: 1, transform: "none", offset: at(300) },
        { opacity: 1, transform: "none", offset: at(HOLD - 200 + late), easing: "cubic-bezier(0.6, 0, 0.1, 1)" },
        { opacity: 1, transform: move, offset: at(total - 140) },
        { opacity: 0, transform: move },
      ], 0, total, "linear");
      run(to, [{ opacity: 0 }, { opacity: 1 }], total - 160, 200);
    });
    const brief = el.querySelector("[data-brief]")!;
    run(brief, [{ color: "transparent" }, { color: "#676d73" }], HOLD + 420, 420);
    el.querySelectorAll("[data-late]").forEach((n, i) =>
      run(n, [{ opacity: 0, transform: "translateY(20px)" }, { opacity: 1, transform: "none" }], HOLD + 1150 + i * 140, 560, "cubic-bezier(0.2, 0.8, 0.2, 1)"),
    );

    const stop = () => {
      running.forEach((a) => a.cancel());
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
    const skip = () => {
      pending.current = false;
      stop();
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    const timer = setTimeout(skip, HOLD + 2000);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [root, active, pending]);
}
