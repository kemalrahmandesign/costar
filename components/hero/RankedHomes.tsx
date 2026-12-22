"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_NEEDS, DEFAULT_SETTINGS } from "@/lib/data";
import { rank, type Match } from "@/lib/match";
import { Photo } from "../Photo";

/** Each row opens around a photo of the home, and leads with what it lacks. */
export function RankedHomes() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(-1);
  const { shown, heldBack } = rank(DEFAULT_NEEDS, DEFAULT_SETTINGS);
  const homes = [...shown, ...heldBack];

  // Open the first one as it arrives, so it is clear the rows do something.
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        root.current!.dataset.in = "";
        setTimeout(() => setOpen((n) => (n === -1 ? 0 : n)), 700);
        seen.disconnect();
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <section ref={root} id="homes" aria-labelledby="homes-h" className="relative bg-secondary px-5 pb-10 pt-24 text-white min-[900px]:px-10 min-[900px]:pt-32">
      <div className="mx-auto max-w-[1360px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 pb-6">
          <h2 id="homes-h" className="text-[20px] font-medium">Four homes, and the catch with each</h2>
          <p className="text-[#c5d7ea]">The search: a house in Arlington under $1.2M, with 3 beds, a garage and an office, near the Metro</p>
        </div>
        <ul className="border-b border-white/20">
          {homes.map((m, i) => (
            <Row key={m.listing.id} match={m} i={i} open={open === i} onOpen={(v) => setOpen(v ? i : -2)} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function Row({ match: m, i, open, onOpen }: { match: Match; i: number; open: boolean; onOpen: (v: boolean) => void }) {
  const l = m.listing;
  const says = (v: Match["rows"][number]["verdict"]) => m.rows.filter((r) => r.verdict === v);
  const groups = [["Fits", says("match")], ["Doesn’t fit", says("miss")], ["Ask the agent", says("ask")]] as const;
  const [, before, after] = l.address.replace(/,.*/, "").match(/^(\d+(?: [NS])?) (.*)$/)!;
  return (
    <li className="border-t border-white/20" style={{ "--i": i } as React.CSSProperties} onPointerMove={(e) => e.pointerType === "mouse" && !open && (e.movementX || e.movementY) && onOpen(true)}>
      <button aria-expanded={open} aria-controls={`home-${l.id}`} onClick={() => onOpen(!open)} className="grid w-full items-center gap-x-6 py-4 text-left outline-white min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:py-5">
        <span className="rise font-display text-[clamp(36px,6.4vw,104px)] font-medium leading-[1.02] tracking-[-0.045em]">
          <span>
            {before}
            {" "}
            <span aria-hidden className={`mx-[0.02em] hidden min-[900px]:inline-block h-[0.74em] overflow-hidden rounded-[0.16em] align-[-0.06em] transition-[width] duration-700 ease-[cubic-bezier(0.2,0.9,0.2,1)] motion-reduce:transition-none ${open ? "w-[1.55em]" : "w-0"}`}>
              <Photo id={l.id} className="h-full !w-[1.55em] max-w-none" />
            </span>{" "}
            {after}
          </span>
        </span>
        <span className="text-[18px] font-medium max-[899px]:mt-1">{says("miss")[0]?.short.replace("min to Metro", "min walk to the Metro")}</span>
      </button>
      <div id={`home-${l.id}`} inert={!open} className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.2,0.9,0.2,1)] motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <Photo id={l.id} className="mb-5 h-56 rounded-[24px] min-[900px]:hidden" />
          <dl className="grid gap-x-10 gap-y-5 pb-8 text-[18px] min-[900px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1.4fr)]">
            {groups.map(([name, rows]) => rows.length > 0 && (
              <div key={name}>
                <dt className="text-[15px] text-[#c5d7ea]">{name}</dt>
                <dd className="text-pretty font-medium">{rows.map((r) => r.title.replace("to Metro", "to the Metro")).join(rows[0].verdict === "ask" ? " " : ", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </li>
  );
}
