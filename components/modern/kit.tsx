"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon, SkinLink } from "../ui";

/** Screen for the modern system. `overlay` sits above the scroll area, inside the phone. */
export function Screen({ children, footer, overlay, dark }: { children: ReactNode; footer?: ReactNode; overlay?: ReactNode; dark?: boolean }) {
  return (
    <div className={`font-modern relative mx-auto max-w-[430px] font-normal framed:h-full framed:max-w-none ${dark ? "bg-secondary text-white" : "bg-white text-ink"}`}>
      <div inert={Boolean(overlay)} className="flex min-h-dvh flex-col [scrollbar-width:none] framed:h-full framed:min-h-0 framed:overflow-y-auto">
        <main className="flex-1">{children}</main>
        <footer className={`shrink-0 ${footer ? "sticky bottom-0 z-20" : ""} ${dark ? "bg-secondary" : "bg-white"}`}>
          {footer && <div className="px-5 pb-1 pt-3 framed:pb-5">{footer}</div>}
          <p className={`px-2 py-2 text-center text-[11px] framed:hidden ${dark ? "text-white" : "text-quiet"}`}>
            Unsolicited concept by Kemal Rahman. Not affiliated with Homes.com.
          </p>
          <SkinLink />
        </footer>
      </div>
      {overlay}
    </div>
  );
}

export function Pill({ children, tone = "ink", className = "", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "ink" | "white" | "mist" | "next" }) {
  const look = {
    ink: "bg-ink text-white hover:bg-[#2a2e33] disabled:bg-mist disabled:text-quiet",
    next: "bg-primary text-black hover:bg-sorbus disabled:bg-mist disabled:text-quiet",
    white: "bg-white text-ink hover:bg-mist",
    mist: "bg-mist text-ink hover:bg-[#e4e6e9]",
  }[tone];
  return (
    <button {...rest} className={`flex min-h-14 w-full items-center justify-center rounded-full px-6 text-[17px] font-medium transition-colors ${look} ${className}`}>
      {children}
    </button>
  );
}

export function RoundBack({ onBack, dark }: { onBack: () => void; dark?: boolean }) {
  return (
    <button onClick={onBack} aria-label="Back" className={`grid size-11 place-items-center rounded-full ${dark ? "bg-white/15 text-white outline-white" : "bg-white text-ink shadow-[0_2px_10px_rgb(0_0_0/0.18)]"}`}>
      <Icon name="back" size={22} />
    </button>
  );
}

export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      requestAnimationFrame(() => before?.isConnected && before.focus({ preventScroll: true }));
    };
  }, []);
  return (
    <div className="fixed inset-0 z-30 flex items-end framed:absolute">
      <button aria-label="Close" tabIndex={-1} onClick={onClose} className="fade-in absolute inset-0 cursor-default bg-black/45" />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} className="sheet-up relative mx-auto w-full max-w-[430px] rounded-t-[32px] bg-white p-5 pb-6 outline-none">
        {children}
      </div>
    </div>
  );
}

export function Choice<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full bg-mist p-1">
      {options.map((o) => (
        <button key={o.value} aria-pressed={value === o.value} onClick={() => onChange(o.value)} className={`min-h-11 flex-1 rounded-full px-2 font-medium transition-colors ${value === o.value ? "bg-ink text-white" : "text-ink"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
