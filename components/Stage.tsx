"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { LINKS } from "@/lib/links";
import { PhoneFrame } from "./PhoneFrame";
import { Icon, type Skin } from "./ui";

export type Beat = "today" | "heard" | "listing" | "brief" | "agent";

const BEATS: { id: Beat; name: string; title: string; line: string }[] = [
  {
    id: "today",
    name: "Today",
    title: "Today, you get four homes and no explanation.",
    line: "I typed one sentence. It set five filters and replied “There are 4 properties.”",
  },
  {
    id: "heard",
    name: "What it heard",
    title: "First, it repeats what you asked for.",
    line: "It marks its guesses too. I never said 15 minutes. Change it to 20 and a different house comes first.",
  },
  {
    id: "listing",
    name: "The listing",
    title: "Then it tells you what’s missing.",
    line: "There’s no garage, and the listing never mentions an office. You know both before you book a tour.",
  },
  {
    id: "brief",
    name: "The message",
    title: "It writes to the agent for you.",
    line: "Your questions are already in it. Your max budget stays private, because this agent works for the seller.",
  },
  {
    id: "agent",
    name: "What the agent gets",
    title: "The agent gets questions they can answer.",
    line: "Not “Is this home still available?”",
  },
];

const DESK = "(min-width: 1024px)";
const watchDesk = (fn: () => void) => {
  const m = matchMedia(DESK);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

/**
 * On laptop screens, frames the prototype for presenting. Below 1024px it adds
 * nothing, so phones get only the prototype.
 */
export function Stage({ beat, onBeat, skin, setSkin, children }: { beat: Beat; onBeat: (b: Beat) => void; skin: Skin; setSkin: (s: Skin) => void; children: ReactNode }) {
  const desk = useSyncExternalStore(watchDesk, () => matchMedia(DESK).matches, () => false);
  const at = BEATS.findIndex((b) => b.id === beat);
  const now = BEATS[at];

  const latest = useRef({ at, onBeat });
  useEffect(() => {
    latest.current = { at, onBeat };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return;
      if ((e.target as HTMLElement).closest?.("input, textarea")) return;
      if (!matchMedia("(min-width: 1024px)").matches) return;
      const next = BEATS[latest.current.at + step];
      if (!next) return;
      e.preventDefault();
      latest.current.onBeat(next.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const modern = skin === "modern";
  return (
    <div className={`lg:h-dvh lg:overflow-hidden lg:px-16 ${modern ? "stage-modern" : "lg:bg-secondary"}`}>
      <div className="lg:mx-auto lg:grid lg:h-full lg:max-w-[1160px] lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16">
        {desk && (
          <aside data-stage className={`flex h-full flex-col justify-between py-10 ${modern ? "font-modern font-normal text-ink" : "text-white"}`}>
            <div className="flex items-center justify-between gap-6">
              <a href={LINKS.hero} className={`-ml-1.5 flex min-h-11 items-center gap-1 text-[17px] font-medium hover:underline hover:underline-offset-4 ${modern ? "" : "outline-white"}`}><Icon name="back" size={22} />Home page</a>
              <div role="group" aria-label="Design system" className={`flex gap-1 rounded-full p-1 ${modern ? "bg-black/10" : "bg-black/25"}`}>
                {(["current", "modern"] as const).map((s) => (
                  <button key={s} aria-pressed={skin === s} onClick={() => setSkin(s)} className={`min-h-10 rounded-full px-4 text-[15px] font-medium transition-colors ${modern ? "" : "outline-white"} ${skin === s ? "bg-white text-black" : modern ? "hover:bg-black/10" : "hover:bg-white/15"}`}>
                    {s === "modern" ? "Modern system" : "Homes.com’s system"}
                  </button>
                ))}
              </div>
            </div>
            <div key={beat} className="stage-in">
              <h2 className={`max-w-[15ch] text-balance font-medium ${modern ? "font-display text-[clamp(42px,4.8vw,68px)] leading-none tracking-[-0.04em]" : "text-[clamp(40px,4.5vw,62px)] leading-[1.04] tracking-[-0.02em]"}`}>{now.title}</h2>
              <p className="mt-6 max-w-[34ch] text-[22px] leading-snug">{now.line}</p>
            </div>
            <div>
              <nav aria-label="Presentation">
                <ol className="flex gap-3">
                  {BEATS.map((b, i) => (
                    <li key={b.id} className="flex-1">
                      <button aria-current={i === at ? "step" : undefined} onClick={() => onBeat(b.id)} className={`block w-full pb-2 pt-3 text-left ${modern ? "" : "outline-white"}`}>
                        <span className={`block h-1 rounded-full transition-colors ${i === at ? (modern ? "bg-ink" : "bg-primary") : modern ? "bg-black/20" : "bg-white/35"}`} />
                        <span className={`mt-2 block text-sm leading-tight ${i === at ? "font-medium" : "font-normal"}`}>{b.name}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
              <p className="mt-6 text-sm font-normal">Unsolicited concept by Kemal Rahman. Not affiliated with Homes.com.</p>
            </div>
          </aside>
        )}
        {desk ? <PhoneFrame>{children}</PhoneFrame> : children}
      </div>
    </div>
  );
}
