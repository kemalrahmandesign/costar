import { useLayoutEffect, type RefObject } from "react";
import { CRITERIA } from "@/lib/data";

const FLIGHT = 540;

/**
 * The buyer’s own words lift out of the sentence and land as chips.
 * What they said goes first, what Homes Ai guessed goes last.
 *
 * Everything is in place in the DOM from the start and only held back by
 * animation delays, so cancelling at any moment leaves the finished screen.
 * Any tap or key skips it. It never runs under prefers-reduced-motion.
 */
export function useHeardIntro(root: RefObject<HTMLElement | null>, active: boolean, pending: RefObject<boolean>) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!active || !pending.current || !el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pending.current = false;
      return;
    }

    const running: Animation[] = [];
    const ghosts: HTMLElement[] = [];
    const play = (node: Element | null, frames: Keyframe[], delay: number, duration: number, easing = "ease-out") => {
      if (node) running.push(node.animate(frames, { delay, duration, easing, fill: "backwards" }));
    };
    const find = (attr: string, id: string) => el.querySelector<HTMLElement>(`[data-${attr}="${id}"]`);
    const origin = el.getBoundingClientRect();
    // The phone frame is scaled down on short screens, so convert back to layout pixels.
    const k = origin.width / el.offsetWidth || 1;

    play(find("intro", "sentence"), [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], 0, 420);
    play(find("intro", "panel"), [{ opacity: 0 }, { opacity: 1 }], 560, 300);

    let start = 820;
    let sawGuess = false;
    for (const { id, source } of CRITERIA) {
      const phrase = find("phrase", id);
      const chip = find("chip", id);
      if (!phrase || !chip) continue;
      if (source === "guess" && !sawGuess) {
        start += 380;
        sawGuess = true;
      }
      const land = start + FLIGHT;

      play(phrase, [{ borderColor: "transparent" }, { borderColor: "transparent", offset: 0.01 }, { borderColor: "#00488a" }], start - 120, 200);
      const from = phrase.getClientRects()[0];
      const to = chip.querySelector("[data-label]")!.getBoundingClientRect();
      const ghost = document.createElement("span");
      ghost.textContent = phrase.textContent;
      ghost.setAttribute("aria-hidden", "true");
      ghost.className = "heard-ghost";
      ghost.style.top = `${(from.top - origin.top) / k}px`;
      el.append(ghost);
      ghosts.push(ghost);
      // A phrase that wraps would start half off screen, so keep it inside the page.
      const left = Math.min(from.left, origin.right - (ghost.offsetWidth + 16) * k);
      ghost.style.left = `${(left - origin.left) / k}px`;
      const x = (to.left - left) / k;
      const y = (to.top - from.top) / k;
      running.push(
        ghost.animate(
          [
            { opacity: 0, transform: "translate(0, 0)" },
            { opacity: 1, transform: "translate(0, -3px)", offset: 0.12 },
            { opacity: 1, transform: `translate(${x}px, ${y}px)`, offset: 0.9 },
            { opacity: 0, transform: `translate(${x}px, ${y}px)` },
          ],
          { delay: start, duration: FLIGHT, easing: "cubic-bezier(0.5, 0, 0.2, 1)" },
        ),
      );
      play(chip, [{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], land - 90, 220);
      play(find("note", id), [{ opacity: 0 }, { opacity: 1 }], land + 160, 260);
      start += source === "guess" ? 420 : 240;
    }
    const last = start + FLIGHT - 160;
    play(find("intro", "results"), [{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], last, 420);

    let over = false;
    const stop = () => {
      if (over) return;
      over = true;
      running.forEach((a) => a.cancel());
      ghosts.forEach((g) => g.remove());
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
    const skip = () => {
      pending.current = false;
      stop();
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    const timer = setTimeout(skip, last + 420);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [root, active, pending]);
}
