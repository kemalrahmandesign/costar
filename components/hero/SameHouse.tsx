"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_NEEDS, DEFAULT_SETTINGS } from "@/lib/data";
import { rank, usd, verdictLine } from "@/lib/match";
import { Photo } from "../Photo";

/** One house shown twice. The only difference is the line that says what is missing. */
export function SameHouse() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => e.isIntersecting && (root.current!.dataset.in = ""), { rootMargin: "0px 0px -45% 0px" });
    seen.observe(root.current!);
    return () => seen.disconnect();
  }, []);

  const best = rank(DEFAULT_NEEDS, DEFAULT_SETTINGS).shown[0];
  const l = best.listing;
  const facts = (
    <>
      <p className="text-[22px] font-medium">{usd(l.price)}</p>
      <p>{l.beds} beds, {l.baths} baths, {l.sqft.toLocaleString("en-US")} sq ft</p>
      <p>{l.address}, {l.area}</p>
    </>
  );

  return (
    <section ref={root} id="why" aria-labelledby="why-h" className="bg-white px-5 py-24 text-[18px] leading-[1.45] min-[900px]:px-10 min-[900px]:pb-32 min-[900px]:pt-20">
      <div className="mx-auto max-w-[1360px]">
        <div className="grid items-end gap-x-16 gap-y-6 min-[900px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <h2 id="why-h" className="max-w-[17ch] text-balance font-display text-[clamp(42px,5vw,80px)] font-medium leading-[0.98] tracking-[-0.045em]">Which one tells you there’s no garage?</h2>
          <p className="max-w-[44ch] text-pretty min-[900px]:pb-2">
            I asked Homes Ai, the search assistant on Homes.com, for a house with a garage. It showed me one without, and nothing on the page pointed that out. The Brief is my idea for fixing that.
          </p>
        </div>
        <div className="mt-14 grid gap-x-6 gap-y-14 min-[900px]:mt-12 min-[900px]:grid-cols-2">
          <figure>
            <figcaption className="mb-4 font-medium">Homes.com today</figcaption>
            <Photo id={l.id} className="h-[260px] rounded-[28px] object-[50%_78%] min-[900px]:h-[clamp(240px,44svh,480px)]" />
            <div className="mt-5">{facts}</div>
          </figure>
          <figure>
            <figcaption className="mb-4 font-medium">With The Brief</figcaption>
            <Photo id={l.id} className="h-[260px] rounded-[28px] object-[50%_78%] min-[900px]:h-[clamp(240px,44svh,480px)]" />
            <div className="mt-5">
              <p className="rise text-balance font-display text-[clamp(32px,3.2vw,50px)] font-medium leading-[1.04] tracking-[-0.035em]"><span>{verdictLine(best)}</span></p>
            </div>
            <div className="mt-4">{facts}</div>
          </figure>
        </div>
        <p className="mt-12 text-[15px] text-quiet">Recreated from my own search on December 21, 2026, with an invented house.</p>
      </div>
    </section>
  );
}
