"use client";

import { useEffect, useState, type ReactNode } from "react";

const W = 410;
const H = 864;

/**
 * A 390 by 844 screen in a 10px bezel. It is always drawn at that size and then
 * scaled to fit, so the proportions never change on short windows.
 */
export function PhoneFrame({ maxHeight, children }: { maxHeight?: number; children: ReactNode }) {
  const [scale, setScale] = useState(0.85);
  useEffect(() => {
    const fit = () => {
      const h = Math.min(window.innerHeight - 48, maxHeight ?? Infinity);
      setScale(Math.min(1, h / H, (window.innerWidth - 32) / W));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [maxHeight]);

  return (
    <div style={{ width: W * scale, height: H * scale }} className="shrink-0">
      <div data-framed style={{ width: W, height: H, transform: `scale(${scale})` }} className="origin-top-left rounded-[56px] bg-black p-[10px] shadow-[0_30px_80px_rgb(0_0_0/0.35)]">
        {/* clip-path, because sticky bars can paint over rounded overflow corners */}
        <div className="h-full bg-white [clip-path:inset(0_round_46px)]">{children}</div>
      </div>
    </div>
  );
}
