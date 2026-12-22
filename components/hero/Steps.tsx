"use client";

import { useEffect, useRef } from "react";
import heard from "@/assets/case/modern-heard.webp";
import listing from "@/assets/case/modern-listing.webp";
import message from "@/assets/case/modern-message.webp";
import { PhoneShot } from "../PhoneShot";

const STEPS = [
  { title: "It repeats your search back to you.", line: "Highlighted words are guesses. You said “walk to the Metro”, so it picked 15 minutes. You can change that.", shot: heard, alt: "The search written as one sentence, with two guesses highlighted" },
  { title: "It tells you what’s missing.", line: "Every home is checked against your list. If there’s no garage, you read that before you book a tour.", shot: listing, alt: "A listing that says No garage, then asks which room works as an office" },
  { title: "It asks the agent for you.", line: "The listing never mentions an office, so your message asks about it. It’s already written. You just send it.", shot: message, alt: "A message to the agent, already written with the buyer’s two questions" },
];

/** Three real screens from the prototype. They drift at slightly different speeds. */
export function Steps() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const phones = [...root.current!.querySelectorAll<HTMLElement>("[data-drift]")];
    let raf = 0;
    const draw = () => {
      raf = 0;
      phones.forEach((el, i) => {
        const r = el.parentElement!.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, r.top / innerHeight));
        el.style.transform = `translate3d(0, ${p * (innerWidth < 900 ? 60 : 70 + i * 60)}px, 0)`;
      });
    };
    const onScroll = () => (raf ||= requestAnimationFrame(draw));
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={root} id="how" aria-labelledby="how-h" className="overflow-hidden bg-sky px-5 pt-24 text-[18px] leading-[1.45] min-[900px]:px-10 min-[900px]:pt-32">
      <div className="mx-auto max-w-[1360px]">
        <h2 id="how-h" tabIndex={-1} className="outline-none font-display text-[clamp(42px,6vw,92px)] font-medium leading-[0.98] tracking-[-0.045em]">How it works</h2>
        <ol className="mt-12 grid gap-x-10 gap-y-16 min-[900px]:mt-16 min-[900px]:grid-cols-3 min-[1200px]:gap-x-16">
          {STEPS.map((s) => (
            <li key={s.title} className="flex flex-col">
              <h3 className="max-w-[16ch] text-balance font-display text-[clamp(28px,2.5vw,38px)] font-medium leading-[1.06] tracking-[-0.03em]">{s.title}</h3>
              <p className="mb-10 mt-4 max-w-[38ch] text-pretty">{s.line}</p>
              <div className="mt-auto -mx-8 h-[600px] overflow-hidden px-8 min-[900px]:h-[clamp(480px,42vw,600px)]">
                <div data-drift className="mx-auto w-[min(100%,350px)] pt-2 min-[900px]:mx-0"><PhoneShot src={s.shot} alt={s.alt} /></div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
