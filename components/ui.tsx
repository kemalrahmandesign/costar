import { createContext, useContext, type ReactNode } from "react";
import { LINKS } from "@/lib/links";
import type { Match, Row, Verdict } from "@/lib/match";

const PATHS = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6.5 6.5l11 11M17.5 6.5l-11 11",
  back: "M14.5 5.5L8 12l6.5 6.5",
  next: "M9.5 5.5L16 12l-6.5 6.5",
  filters: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  lock: "M7 11V8a5 5 0 0110 0v3M6 11h12v9H6z",
  calendar: "M5 6.5h14V20H5zM5 10.5h14M9 4v4M15 4v4",
} as const;

export function Icon({ name, size = 20, className = "" }: { name: keyof typeof PATHS; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`shrink-0 ${className}`}>
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Marks anything Homes Ai did. The gradient appears nowhere else. */
export function AiMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <defs>
        <linearGradient id="ai-mark" x1="0" x2="1">
          <stop stopColor="#EE8506" />
          <stop offset=".5" stopColor="#F26CE5" />
          <stop offset="1" stopColor="#818EFE" />
        </linearGradient>
      </defs>
      <path fill="url(#ai-mark)" d="M12 2c1.1 5.8 4.2 8.9 10 10-5.8 1.1-8.9 4.2-10 10-1.1-5.8-4.2-8.9-10-10 5.8-1.1 8.9-4.2 10-10z" />
    </svg>
  );
}

export type Skin = "current" | "modern";
export const SkinContext = createContext<{ skin: Skin; setSkin: (s: Skin) => void } | null>(null);

/** On phones there is no presenting view, so the system switch lives in the footer. */
export function SkinLink() {
  const ctx = useContext(SkinContext);
  if (!ctx) return null;
  const next = ctx.skin === "modern" ? "current" : "modern";
  return (
    <div className="-mt-2 flex justify-center gap-2 text-xs font-medium underline underline-offset-2 framed:hidden">
      <a href={LINKS.hero} className="flex min-h-9 items-center px-3">Home page</a>
      <button onClick={() => ctx.setSkin(next)} className="min-h-9 px-3 underline">
        {next === "modern" ? "See it in a modern system" : "See it in Homes.com’s system"}
      </button>
    </div>
  );
}

export function Shell({ title, onBack, right, footer, children }: { title: ReactNode; onBack?: () => void; right?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col bg-white [scrollbar-width:none] sm:shadow-card framed:h-full framed:min-h-0 framed:max-w-none framed:overflow-y-auto framed:shadow-none">
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-1 border-b border-mercury bg-white px-2">
        {onBack ? (
          <button onClick={onBack} aria-label="Back" className="grid size-11 place-items-center rounded-button">
            <Icon name="back" size={24} />
          </button>
        ) : (
          <>
            <a href={LINKS.hero} aria-label="Back to the home page" className="grid size-11 place-items-center rounded-button framed:hidden"><Icon name="back" size={24} /></a>
            <span className="hidden w-2 framed:block" />
          </>
        )}
        <div className="flex min-w-0 flex-1 items-center gap-2 font-medium">{title}</div>
        {right}
      </header>
      <main className="flex-1">{children}</main>
      <footer className={`sticky bottom-0 z-20 shrink-0 border-t border-mercury bg-white ${footer ? "framed:pb-4" : "framed:hidden"}`}>
        {footer && <div className="px-4 pt-3">{footer}</div>}
        <p className="px-2 py-2 text-center text-[11px] font-normal text-charcoal framed:hidden">
          Unsolicited concept by Kemal Rahman. Not affiliated with Homes.com.
        </p>
        <SkinLink />
      </footer>
    </div>
  );
}

export function PrimaryButton({ children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className="flex h-12 w-full items-center justify-center gap-2 rounded-button bg-sorbus px-5 font-medium text-black transition-colors hover:bg-primary-hover disabled:bg-mercury disabled:text-charcoal">
      {children}
    </button>
  );
}

export function SecondaryButton({ children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} className="flex h-12 w-full items-center justify-center gap-2 rounded-button border border-secondary bg-white px-5 font-medium text-secondary transition-colors hover:bg-cultured">
      {children}
    </button>
  );
}

const TONE: Record<Verdict, { text: string; bg: string; word: string }> = {
  match: { text: "text-green", bg: "bg-green", word: "Match" },
  miss: { text: "text-brick-red", bg: "bg-brick-red", word: "Miss" },
  ask: { text: "text-secondary", bg: "bg-secondary", word: "Ask" },
};

export function VerdictDot({ verdict }: { verdict: Verdict }) {
  return (
    <span className={`grid size-6 shrink-0 place-items-center rounded-full text-white ${TONE[verdict].bg}`}>
      {verdict === "ask" ? (
        <span aria-hidden className="text-sm font-medium leading-none">?</span>
      ) : (
        <Icon name={verdict === "match" ? "check" : "x"} size={16} />
      )}
      <span className="sr-only">{TONE[verdict].word}:</span>
    </span>
  );
}

/** One segment per must-have. Three states, told apart by fill as well as color. */
export function ScoreBar({ match }: { match: Match }) {
  const order: Verdict[] = ["match", "ask", "miss"];
  const must = match.rows.filter((r) => r.priority === "must");
  return (
    <span aria-hidden className="flex gap-1">
      {order.flatMap((v) =>
        must.filter((r) => r.verdict === v).map((r) => (
          <span key={r.id} className={`h-1.5 flex-1 rounded-full ${v === "match" ? "bg-green" : v === "ask" ? "border border-secondary bg-white" : "bg-brick-red"}`} />
        )),
      )}
    </span>
  );
}

export function scoreText(m: Match) {
  return m.mustTotal ? `${m.mustMatched} of ${m.mustTotal} must-haves` : "No must-haves set";
}

export function Flag({ row }: { row: Row }) {
  const nice = row.priority === "nice";
  return (
    <span className={`inline-flex items-center gap-1 text-sm font-normal ${nice ? "text-charcoal" : TONE[row.verdict].text}`}>
      {row.verdict === "ask" ? <span aria-hidden className="font-medium">?</span> : <Icon name={row.verdict === "miss" ? "x" : "check"} size={16} />}
      {row.short}
      {nice && " (nice to have)"}
    </span>
  );
}

export function Switch({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex min-h-12 w-full items-center gap-3 py-2 text-left">
      <span className="flex-1">
        <span className="block font-normal">{label}</span>
        {hint && <span className="block text-sm text-charcoal">{hint}</span>}
      </span>
      <span aria-hidden className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-secondary" : "bg-boulder"}`}>
        <span className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white transition-transform ${on ? "translate-x-5" : ""}`} />
      </span>
    </button>
  );
}
