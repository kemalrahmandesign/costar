import {
  CRITERIA,
  LISTINGS,
  MAX_PRICE,
  type CriterionId,
  type Listing,
  type Needs,
  type Priority,
  type Settings,
} from "./data.ts";

export type Verdict = "match" | "miss" | "ask";
export type Row = {
  id: CriterionId;
  priority: Priority;
  verdict: Verdict;
  /** Full line for the listing page. */
  title: string;
  note?: string;
  /** Short form for a result card. */
  short: string;
  question?: string;
};

export type Match = {
  listing: Listing;
  rows: Row[];
  mustTotal: number;
  mustMatched: number;
  mustMissed: number;
  mustAsk: number;
  niceMatched: number;
};

export const usd = (n: number) => "$" + n.toLocaleString("en-US");

export function chipLabel(id: CriterionId, s: Settings): string {
  switch (id) {
    case "type":
      return "House";
    case "beds":
      return s.bedsExact ? "Exactly 3 beds" : "3 or more beds";
    case "price":
      return "Under $1.2M";
    case "garage":
      return "Garage";
    case "office":
      return "Home office";
    case "metro":
      return `${s.metroMax} min walk to Metro`;
  }
}

const VERDICT = { yes: "match", no: "miss", unknown: "ask" } as const;

function judge(id: CriterionId, l: Listing, s: Settings): Omit<Row, "id" | "priority"> {
  switch (id) {
    case "type":
      return l.kind === "House"
        ? { verdict: "match", title: "House", short: "House" }
        : { verdict: "miss", title: `${l.kind}, not a house`, short: "Not a house" };
    case "beds": {
      const ok = s.bedsExact ? l.beds === 3 : l.beds >= 3;
      return {
        verdict: ok ? "match" : "miss",
        title: `${l.beds} beds`,
        note: ok ? undefined : "You asked for exactly 3",
        short: `${l.beds} beds`,
      };
    }
    case "price": {
      const ok = l.price < MAX_PRICE;
      const gap = Math.abs(MAX_PRICE - l.price);
      return {
        verdict: ok ? "match" : "miss",
        title: usd(l.price),
        note: `${usd(gap)} ${ok ? "under" : "over"} your max`,
        short: ok ? "In budget" : "Over budget",
      };
    }
    case "metro": {
      const ok = l.metroMin <= s.metroMax;
      return {
        verdict: ok ? "match" : "miss",
        title: `${l.metroMin} min walk to Metro`,
        note: ok ? undefined : `${l.metroMin - s.metroMax} min over the ${s.metroMax} you set`,
        short: `${l.metroMin} min to Metro`,
        question: ok ? undefined : "what is the quickest walking route to the Metro?",
      };
    }
    case "garage":
    case "office": {
      const f = l[id];
      const noun = id === "garage" ? "garage" : "home office";
      const title =
        f.value === "yes"
          ? noun[0].toUpperCase() + noun.slice(1)
          : f.value === "no"
            ? `No ${noun}`
            : id === "garage"
              ? "Is there a garage?"
              : "Which room works as an office?";
      return {
        verdict: VERDICT[f.value],
        title,
        note: f.note,
        short: f.value === "no" ? `No ${noun}` : f.value === "unknown" ? `Ask about ${id}` : noun,
        question: f.ask,
      };
    }
  }
}

export function matchListing(l: Listing, needs: Needs, s: Settings): Match {
  const rows: Row[] = CRITERIA.filter((c) => !needs[c.id].removed).map((c) => ({
    id: c.id,
    priority: needs[c.id].priority,
    ...judge(c.id, l, s),
  }));
  const must = rows.filter((r) => r.priority === "must");
  const count = (v: Verdict) => must.filter((r) => r.verdict === v).length;
  return {
    listing: l,
    rows,
    mustTotal: must.length,
    mustMatched: count("match"),
    mustMissed: count("miss"),
    mustAsk: count("ask"),
    niceMatched: rows.filter((r) => r.priority === "nice" && r.verdict === "match").length,
  };
}

/**
 * Best first. Property type is a gate, not a point: on a flat score the condo
 * would win this search with 5 of 6, which is how a house search fills with condos.
 * Gated homes are returned separately so the UI can say they were held back.
 */
export function rank(needs: Needs, s: Settings): { shown: Match[]; heldBack: Match[] } {
  const all = LISTINGS.map((l) => matchListing(l, needs, s)).sort(
    (a, b) =>
      a.mustMissed - b.mustMissed ||
      b.mustMatched - a.mustMatched ||
      b.niceMatched - a.niceMatched ||
      a.listing.metroMin - b.listing.metroMin,
  );
  const gated = (m: Match) =>
    m.rows.some((r) => r.id === "type" && r.priority === "must" && r.verdict === "miss");
  return { shown: all.filter((m) => !gated(m)), heldBack: all.filter(gated) };
}

const things = (n: number) => (n === 1 ? "1 thing" : `${n} things`);

/** The honest headline. Never counts an open question as a match. */
export function summary(shown: Match[], houseIsMust: boolean): string {
  const noun = houseIsMust ? "house" : "home";
  const total = shown[0]?.mustTotal ?? 0;
  if (total === 0) return "Nothing is a must-have right now, so nothing is ruled out.";
  const all = shown.filter((m) => m.mustMatched === m.mustTotal);
  if (all.length)
    return all.length === 1
      ? `1 ${noun} has everything you must have.`
      : `${all.length} ${noun}s have everything you must have.`;
  const best = shown[0];
  if (best.mustMissed === 0)
    return `Nothing is missing from the top ${noun}, but there ${best.mustAsk === 1 ? "is" : "are"} ${things(best.mustAsk)} to ask about.`;
  const tail = best.mustAsk ? `, with ${things(best.mustAsk)} to ask about` : "";
  return `No ${noun} has all ${total}. The closest has ${best.mustMatched}${tail}.`;
}

/** The exceptions, said plainly: "No garage. Ask about the office." */
export function verdictLine(m: Match): string {
  const must = m.rows.filter((r) => r.priority === "must");
  const misses = must.filter((r) => r.verdict === "miss").map((r) => r.short.replace(" to Metro", " to the Metro"));
  const asks = must.filter((r) => r.verdict === "ask").map((r) => `Ask about the ${r.id}`);
  const all = [...misses, ...asks];
  return all.length ? all.join(". ") + "." : "Nothing missing.";
}
