import type { Listing } from "./data.ts";
import type { Match, Row } from "./match.ts";

export type Share = {
  looking: boolean;
  questions: boolean;
  tour: boolean;
  budget: boolean;
  others: boolean;
};
export const DEFAULT_SHARE: Share = {
  looking: true,
  questions: true,
  tour: true,
  budget: false,
  others: false,
};

export type Question = { id: Row["id"]; text: string };

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six"];

export function questionsFor(m: Match): Question[] {
  // Open questions first: they decide whether the home works at all.
  return [...m.rows]
    .filter((r) => r.question)
    .sort((a, b) => (a.verdict === "ask" ? 0 : 1) - (b.verdict === "ask" ? 0 : 1))
    .map((r) => ({ id: r.id, text: r.question! }));
}

function lookingFor(m: Match, asked: Set<string>, bedsExact: boolean): string {
  const has = (id: Row["id"]) => m.rows.some((r) => r.id === id);
  const beds = has("beds") ? (bedsExact ? "3 bed " : "3+ bed ") : "";
  const type = has("type") ? "house" : "home";
  const metro = has("metro") ? " I can walk to the Metro from" : "";
  // Needs already covered by a question are not repeated here.
  const extras = [
    has("office") && !asked.has("office") && "a home office",
    has("garage") && !asked.has("garage") && "a garage",
  ].filter(Boolean) as string[];
  const tail = extras.length ? `${metro ? "," : ""} with ${extras.join(" and ")}` : "";
  return `I’m looking for a ${beds}${type}${metro}${tail}.`;
}

export type Part = { id: "hello" | "looking" | "budget" | "questions" | "others" | "tour" | "fallback"; text: string };
type ComposeInput = {
  match: Match;
  share: Share;
  questions: Question[];
  day: string;
  others: Listing[];
  bedsExact: boolean;
};

export function composeParts(input: ComposeInput): Part[] {
  const { match, share, day, others, bedsExact } = input;
  const qs = share.questions ? input.questions : [];
  const parts: Part[] = [{ id: "hello", text: `Hi ${match.listing.agent.first},` }];

  if (share.looking) parts.push({ id: "looking", text: lookingFor(match, new Set(qs.map((q) => q.id)), bedsExact) });
  if (share.budget) parts.push({ id: "budget", text: "My max budget is $1.2 million." });
  if (qs.length === 1) parts.push({ id: "questions", text: `One question: ${qs[0].text}` });
  if (qs.length > 1) {
    const [first, ...rest] = qs.map((q) => q.text);
    // Only join with "and" when every question is a single plain sentence.
    const plain = qs.every((q) => q.text.endsWith("?"));
    parts.push({
      id: "questions",
      text:
        plain && qs.length === 2
          ? `Two questions: ${first.slice(0, -1)}, and ${rest[0]}`
          : `${WORDS[qs.length]} questions. ${[first, ...rest].map(cap).join(" ")}`,
    });
  }
  if (share.others && others.length)
    parts.push({ id: "others", text: `I’m also considering ${others.map((o) => o.address).join(" and ")}.` });
  if (share.tour) parts.push({ id: "tour", text: `I’m free to tour ${day}.` });

  if (parts.length === 1) parts.push({ id: "fallback", text: `I’d like to know more about ${match.listing.address}.` });
  return parts;
}

export const compose = (input: ComposeInput) =>
  composeParts(input)
    .map((p) => p.text)
    .join(" ");

/**
 * What the agent’s card may list. A price match says "this is under my max",
 * so it stays off the card unless the buyer chose to share budget.
 */
export function agentRows(m: Match, share: Share): { fits: Row[]; misses: Row[] } {
  if (!share.looking) return { fits: [], misses: [] };
  const safe = m.rows.filter((r) => r.id !== "price" || share.budget);
  return {
    fits: safe.filter((r) => r.verdict === "match"),
    misses: safe.filter((r) => r.verdict === "miss"),
  };
}
