"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import houseDay from "@/assets/hero/house-day.webp";
import houseDusk from "@/assets/hero/house-dusk.webp";
import lightGround from "@/assets/hero/light-ground.webp";
import lightUpper from "@/assets/hero/light-upper.webp";
import treesDay from "@/assets/hero/trees-day.webp";
import treesDusk from "@/assets/hero/trees-dusk.webp";
import { LINKS } from "@/lib/links";

const WORD = "homes";
const HEADLINE = "Know what’s missing before you visit.";
const SENTENCE = "3 bedrooms, a garage and a home office";

/** Where each answer points, in percent of the house picture. */
const ANSWERS = [
  { id: "beds", title: "3 bedrooms", note: "You asked for 3", x: 62.4, from: -24, to: 50, at: 0.66 },
  { id: "garage", title: "No garage", note: "You asked for one", x: 86.4, from: -38, to: 64, at: 0.74 },
  { id: "office", title: "Home office?", note: "The listing doesn’t say", x: 13.6, from: -36, to: 36, at: 0.82 },
];

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const range = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 4;

/** The opening, in milliseconds: letters rise one after another while the scene settles. */
const OPEN = { total: 2600, letter: 1150, gap: 120 };

/**
 * One pinned scene, drawn in layers: sky, word, trees, house. Scrolling sinks
 * the word behind the roof, brings dusk, then lights only the rooms the listing
 * can back up.
 */
export function Scene() {
  const wrap = useRef<HTMLElement>(null);
  const [dusk, setDusk] = useState(false);
  const [shown, setShown] = useState(0);
  const [typed, setTyped] = useState(SENTENCE.length);
  const tween = useRef(0);

  useEffect(() => {
    const el = wrap.current!;
    const $ = (n: string) => el.querySelector<HTMLElement>(`[data-l="${n}"]`)!;
    const L = { scene: $("scene"), word: $("word"), trees: $("trees"), house: $("house"), day: $("day-ui"), ground: $("ground") };
    const night = [...el.querySelectorAll<HTMLElement>("[data-night]")];
    const [g, u] = [$("light-ground"), $("light-upper")];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = { p: 0, to: 0, mx: 0, my: 0, tx: 0, ty: 0, t: calm ? OPEN.total : 0, start: 0, wind: 0 };
    const letters = L.word.querySelector("text")!;
    let raf = 0;
    let typing: ReturnType<typeof setInterval> | undefined;

    const measure = () => {
      const r = el.getBoundingClientRect();
      s.to = clamp(-r.top / Math.max(1, r.height - innerHeight));
    };
    const draw = () => {
      const unit = L.scene.offsetWidth / 1672;
      const i = easeOut(s.t / OPEN.total);
      if (s.t < OPEN.total) {
        const off = [...WORD].map((_, n) => (1 - easeOut(range(s.t, n * OPEN.gap, n * OPEN.gap + OPEN.letter))) * 470 * unit);
        letters.setAttribute("dy", off.map((v, n) => (v - (off[n - 1] ?? 0)).toFixed(2)).join(" "));
      } else if (letters.hasAttribute("dy")) letters.removeAttribute("dy");
      const d = smooth(range(s.p, 0.24, 0.56));
      const push = calm ? 0 : s.p;
      const sink = calm ? 0 : smooth(range(s.p, 0.03, 0.46));
      L.word.style.transform = `translate3d(${s.mx * 16}px, ${s.my * 6 + sink * 340 * unit}px, 0)`;
      L.word.style.opacity = String(calm ? 1 - d : 1);
      L.trees.style.transform = `translate3d(${s.mx * -4}px, 0, 0) skewX(${s.wind}deg) scale(${1.012 + push * 0.03 + (1 - i) * 0.075})`;
      L.house.style.transform = `translate3d(${s.mx * -10}px, ${(1 - i) * 30 * unit}px, 0) scale(${1 + push * 0.045 + (1 - i) * 0.035})`;
      night.forEach((n) => (n.style.opacity = String(d)));
      L.ground.style.setProperty("--d", String(d));
      g.style.opacity = String(smooth(range(s.p, 0.38, 0.5)));
      u.style.opacity = String(smooth(range(s.p, 0.54, 0.62)));
      L.day.style.opacity = String(1 - range(s.p, 0.1, 0.24));
      setDusk(s.p > 0.4);
      setShown(ANSWERS.filter((a) => s.p > a.at).length);
    };
    const tick = (now: number) => {
      raf = 0;
      if (s.start && s.t < OPEN.total) s.t = Math.min(OPEN.total, now - s.start);
      // A light wind. The base of the picture is the pivot, so only the palms move.
      if (!calm) s.wind = Math.sin(now / 1900) * 0.2 + Math.sin(now / 830) * 0.06;
      const k = calm ? 1 : 0.11;
      s.p += (s.to - s.p) * k;
      s.mx += (s.tx - s.mx) * 0.07;
      s.my += (s.ty - s.my) * 0.07;
      if (Math.abs(s.to - s.p) < 0.0004) s.p = s.to;
      draw();
      const onScreen = s.to < 1 || el.getBoundingClientRect().bottom > 0;
      if (s.p !== s.to || (!calm && onScreen)) wake();
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onScroll = () => {
      measure();
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (calm || e.pointerType !== "mouse") return;
      s.tx = (e.clientX / innerWidth) * 2 - 1;
      s.ty = (e.clientY / innerHeight) * 2 - 1;
      wake();
    };

    // Start once the pictures can be drawn, so nothing pops in halfway through.
    let live = true;
    const begin = () => {
      if (!live || s.start) return;
      s.start = performance.now();
      el.dataset.go = "";
      if (!calm && s.to < 0.05) {
        let n = -46; // wait for the field to arrive
        setTyped(0);
        typing = setInterval(() => {
          setTyped(Math.max(0, ++n));
          if (n >= SENTENCE.length) clearInterval(typing);
        }, 42);
      }
      wake();
    };
    const first = [...el.querySelectorAll<HTMLImageElement>("img[data-first]")];
    Promise.all([document.fonts.ready, ...first.map((n) => n.decode().catch(() => {}))]).then(begin);
    const late = setTimeout(begin, 2500);
    const resized = new ResizeObserver(onScroll);
    resized.observe(el);

    measure();
    s.p = s.to;
    draw();
    el.dataset.ready = "";
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      live = false;
      clearTimeout(late);
      clearInterval(typing);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(tween.current);
      resized.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  /** Asking the question plays the answer: the page scrolls itself to dusk. */
  const answer = () => {
    const el = wrap.current!;
    glide(scrollY + el.getBoundingClientRect().top + el.offsetHeight - innerHeight, 3600);
  };

  const goTo = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.querySelector<HTMLElement>(id)!;
    const to = scrollY + el.getBoundingClientRect().top;
    glide(to, Math.min(2000, 700 + Math.abs(to - scrollY) * 0.45));
    el.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  };

  /** Scrolls smoothly, and lets go the moment the reader scrolls. */
  const glide = (to: number, ms: number) => {
    const from = scrollY;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return window.scrollTo(0, to);
    const t0 = performance.now();
    const stop = () => cancelAnimationFrame(tween.current);
    const step = (now: number) => {
      const t = clamp((now - t0) / ms);
      window.scrollTo(0, from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2));
      if (t < 1) tween.current = requestAnimationFrame(step);
    };
    stop();
    tween.current = requestAnimationFrame(step);
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    window.addEventListener("keydown", stop, { once: true });
  };

  const full = "absolute inset-0 size-full max-w-none";
  return (
    <section ref={wrap} aria-label="Introduction" className="hero-wrap relative h-[330vh] max-[899px]:h-[290vh]">
      <div className="sticky top-0 h-svh overflow-hidden bg-[#2563af]">
        <div aria-hidden className="hero-sky absolute inset-0" />
        <div aria-hidden data-night className="hero-sky-dusk absolute inset-0 opacity-0" />
        <div aria-hidden data-l="ground" className="hero-ground" />

        <div aria-hidden data-l="scene" className="hero-scene">
          <div data-l="word" className="hero-word">
            <svg width="1" height="1" className="overflow-visible"><text textAnchor="middle" fill="#fff" className="hero-letters">{WORD}</text></svg>
          </div>
          <div className="hero-trees">
            <div data-l="trees" className="absolute inset-0 origin-[50%_85%]">
              <Image data-first="" src={treesDay} alt="" loading="eager" className={full} />
              <Image data-night="" src={treesDusk} alt="" loading="eager" className={`${full} opacity-0`} />
            </div>
          </div>
          <div data-l="house" className="hero-house">
            <div className="hero-shadow" />
            <Image data-first="" src={houseDay} alt="" loading="eager" className={full} />
            <Image data-night="" src={houseDusk} alt="" loading="eager" className={`${full} opacity-0`} />
            <Image data-l="light-ground" src={lightGround} alt="" loading="eager" className={`${full} opacity-0`} />
            <Image data-l="light-upper" src={lightUpper} alt="" loading="eager" className={`${full} opacity-0`} />
            <div className="max-[899px]:hidden">
              {ANSWERS.map((a, i) => (
                <div key={a.id} data-on={shown > i || undefined} className="hero-answer text-white" style={{ left: `${a.x}%`, top: `${a.from}%`, height: `${a.to - a.from}%` }}>
                  <i className="hero-line" />
                  <i className="hero-dot" style={a.id === "office" ? { background: "#9ccaf8" } : undefined} />
                  <Answer {...a} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-4 text-white md:justify-end md:gap-8 md:px-10 md:pt-6">
          <p className="font-display text-[20px] font-medium tracking-[-0.02em]">The Brief</p>
          <nav aria-label="Pages" className="flex items-center gap-5 text-[16px] font-medium md:gap-8">
            <a href="#how" onClick={(e) => goTo(e, "#how")} className="hidden min-h-11 items-center outline-white hover:underline hover:underline-offset-4 md:flex">How it works</a>
            <a href={LINKS.why} className="flex min-h-11 items-center outline-white hover:underline hover:underline-offset-4">Case study</a>
            <a href={LINKS.app} className="flex min-h-11 items-center rounded-full bg-white px-5 text-ink outline-white hover:bg-mist">Prototype</a>
          </nav>
        </header>

        {/* On phones the answers stack in the sky, where the word was. */}
        <ul className="absolute inset-x-5 top-[76px] space-y-2.5 text-white min-[900px]:hidden" aria-hidden>
          {ANSWERS.map((a, i) => (
            <li key={a.id} data-on={shown > i || undefined} className="hero-answer-row"><Answer {...a} /></li>
          ))}
        </ul>

        <div className="hero-ui">
          <div data-l="day-ui" inert={dusk} className="hero-panel text-ink">
            <h1 className="text-balance font-display text-[clamp(30px,3.1vw,46px)] font-medium leading-[1.02] tracking-[-0.03em]">
              <span className="sr-only">Homes. {HEADLINE}</span>
              <Letters text={HEADLINE} />
            </h1>
            <button onClick={answer} aria-label={`Search for ${SENTENCE}`} className="hero-field group flex min-h-16 w-full items-center gap-3 rounded-full bg-white p-2 pl-6 text-left text-[15px] leading-tight min-[900px]:text-[17px] shadow-[0_12px_40px_rgb(60_35_10/0.28)] min-[900px]:max-w-[440px] min-[1400px]:max-w-[560px]">
              <span className="relative min-w-0 flex-1 text-balance">
                <span className="invisible">{SENTENCE}</span>
                <span className="absolute inset-0 text-balance">{SENTENCE.slice(0, typed)}<span className={typed < SENTENCE.length ? "inline-block h-[1.1em] w-[2px] translate-y-[0.18em] bg-ink" : "hidden"} /><span className="opacity-0">{SENTENCE.slice(typed)}</span></span>
              </span>
              <span className="flex min-h-12 items-center rounded-full bg-primary px-5 font-medium text-black transition-colors group-hover:bg-sorbus">Search</span>
            </button>
          </div>
          <div inert={!dusk} data-on={dusk && shown > 2 ? "" : undefined} className="hero-panel hero-panel-dusk text-white">
            <p className="text-balance font-display text-[clamp(30px,3.1vw,46px)] font-medium leading-[1.02] tracking-[-0.03em]">Every home, checked against what you asked for.</p>
            <div className="flex gap-3 min-[900px]:shrink-0">
              <a href={LINKS.app} className="flex min-h-14 items-center whitespace-nowrap rounded-full bg-primary px-5 min-[900px]:px-7 text-[17px] font-medium text-black outline-white hover:bg-sorbus">Try the prototype</a>
              <a href="#how" onClick={(e) => goTo(e, "#how")} className="flex min-h-14 items-center whitespace-nowrap rounded-full border border-white/60 px-5 min-[900px]:px-7 text-[17px] font-medium outline-white hover:bg-white/10">How it works</a>
            </div>
          </div>
        </div>

        <p className="sr-only">
          A modern house at midday turns to dusk as you scroll. Its bedroom lights up: 3 bedrooms, and you asked for 3. No garage, and you asked for one. Home office? The listing doesn’t say.
        </p>
      </div>
    </section>
  );
}

/** Each letter rises out of a mask, left to right. */
function Letters({ text }: { text: string }) {
  const words = text.split(" ");
  const before = words.map((_, w) => words.slice(0, w).join("").length);
  return (
    <span aria-hidden>
      {words.map((word, w) => (
        <span key={w}>
          <span className="flow-word">
            {[...word].map((c, i) => <span key={i} style={{ "--i": before[w] + i } as React.CSSProperties}>{c}</span>)}
          </span>{" "}
        </span>
      ))}
    </span>
  );
}

function Answer({ id, title, note }: { id: string; title: string; note: string }) {
  return (
    <div className="hero-answer-text">
      <p className={`font-display text-[clamp(24px,2.3vw,36px)] font-medium leading-none tracking-[-0.025em] ${id === "office" ? "text-guess-bright" : ""}`}>{title}</p>
      <p className="mt-1.5 text-[16px] leading-tight min-[900px]:max-w-[15ch] min-[1280px]:max-w-[19ch]">{note}</p>
    </div>
  );
}
