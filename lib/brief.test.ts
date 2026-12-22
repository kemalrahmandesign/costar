import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_NEEDS, DEFAULT_SETTINGS, LISTINGS, type CriterionId, type Needs } from "./data.ts";
import { rank, summary, verdictLine } from "./match.ts";
import { agentRows, compose, DEFAULT_SHARE, questionsFor } from "./message.ts";

const change = (id: CriterionId, patch: Partial<Needs[CriterionId]>): Needs => ({
  ...DEFAULT_NEEDS,
  [id]: { ...DEFAULT_NEEDS[id], ...patch },
});
const top = (needs = DEFAULT_NEEDS, s = DEFAULT_SETTINGS) => rank(needs, s).shown[0];
const write = (share = DEFAULT_SHARE, m = top()) =>
  compose({ match: m, share, questions: questionsFor(m), day: "Saturday", others: [LISTINGS[1]], bedsExact: false });

test("an open question is never counted as a match", () => {
  const m = top();
  assert.equal(m.listing.id, "larkmoor");
  assert.deepEqual([m.mustMatched, m.mustMissed, m.mustAsk, m.mustTotal], [4, 1, 1, 6]);
  assert.equal(
    summary(rank(DEFAULT_NEEDS, DEFAULT_SETTINGS).shown, true),
    "No house has all 6. The closest has 4, with 1 thing to ask about.",
  );
});

test("condo is held back while house is a must-have, and returns when it is not", () => {
  assert.deepEqual(rank(DEFAULT_NEEDS, DEFAULT_SETTINGS).heldBack.map((m) => m.listing.id), ["harlan"]);
  assert.equal(rank(change("type", { priority: "nice" }), DEFAULT_SETTINGS).heldBack.length, 0);
});

test("demoting or removing garage updates the score", () => {
  const demoted = top(change("garage", { priority: "nice" }));
  assert.deepEqual([demoted.mustMatched, demoted.mustTotal, demoted.mustMissed], [4, 5, 0]);
  assert.equal(top(change("garage", { removed: true })).rows.length, 5);
});

test("correcting the 15 minute guess surfaces a different best home", () => {
  const m = top(DEFAULT_NEEDS, { ...DEFAULT_SETTINGS, metroMax: 20, confirmed: ["metro"] });
  assert.equal(m.listing.id, "tamsin");
  assert.deepEqual([m.mustMatched, m.mustMissed], [5, 0]);
});

test("message matches the brief and follows the toggles", () => {
  assert.equal(
    write(),
    "Hi Dana, I’m looking for a 3+ bed house I can walk to the Metro from. Two questions: which room would work as a home office, and is there space to add a garage? I’m free to tour Saturday.",
  );
  assert.ok(!write({ ...DEFAULT_SHARE, tour: false }).includes("Saturday"));
  assert.ok(write({ ...DEFAULT_SHARE, questions: false }).includes("with a home office and a garage"));
  assert.ok(write({ ...DEFAULT_SHARE, others: true }).includes("Tamsin"));
});

test("budget never leaks to the agent unless shared", () => {
  assert.ok(!/budget|1\.2|\$/.test(write()));
  assert.ok(agentRows(top(), DEFAULT_SHARE).fits.every((r) => r.id !== "price"));
  const on = { ...DEFAULT_SHARE, budget: true };
  assert.ok(write(on).includes("$1.2 million"));
  assert.ok(agentRows(top(), on).fits.some((r) => r.id === "price"));
});

test("every toggle and need combination produces clean copy", () => {
  const ids = Object.keys(DEFAULT_NEEDS) as CriterionId[];
  for (let mask = 0; mask < 64; mask++) {
    const needs = structuredClone(DEFAULT_NEEDS);
    ids.forEach((id, i) => (needs[id].removed = Boolean(mask & (1 << i))));
    const { shown, heldBack } = rank(needs, DEFAULT_SETTINGS);
    assert.equal(shown.length + heldBack.length, 4);
    assert.ok(!/undefined|NaN|\u2014/.test(summary(shown, true)));
    for (const m of [...shown, ...heldBack])
      for (let t = 0; t < 32; t++) {
        const share = { looking: !!(t & 1), questions: !!(t & 2), tour: !!(t & 4), budget: !!(t & 8), others: !!(t & 16) };
        const text = write(share, m);
        assert.ok(!/undefined|NaN|\u2014|  |\?\.|\.\./.test(text), text);
      }
  }
});

test("the card headline names the exceptions, not the matches", () => {
  assert.equal(verdictLine(top()), "No garage. Ask about the office.");
  assert.equal(verdictLine(top(DEFAULT_NEEDS, { ...DEFAULT_SETTINGS, metroMax: 20 })), "Ask about the office.");
  assert.equal(verdictLine(top(change("garage", { priority: "nice" }))), "Ask about the office.");
});
