"use client";

import { useEffect, useRef, useState } from "react";
import { BUYER, DEFAULT_NEEDS, DEFAULT_SETTINGS, LISTINGS, type Listing, type Needs, type Settings } from "@/lib/data";
import { matchListing, type Match } from "@/lib/match";
import { composeParts, DEFAULT_SHARE, questionsFor, type Share } from "@/lib/message";
import { tourDays } from "@/lib/tour";
import { AgentScreen } from "./AgentScreen";
import { BriefScreen } from "./BriefScreen";
import { HeardScreen, type View } from "./HeardScreen";
import { ListingScreen } from "./ListingScreen";
import { AgentSide } from "./modern/AgentSide";
import { Heard } from "./modern/Heard";
import { ListingPage } from "./modern/ListingPage";
import { Message } from "./modern/Message";
import { Stage, type Beat } from "./Stage";
import { SkinContext, type Skin } from "./ui";

export type Draft = {
  share: Share;
  dropped: string[];
  day: number;
  name: string;
  email: string;
  /** Set once the buyer types in the message. Toggles never overwrite it. */
  edited: string | null;
};
export type Sent = { message: string; day: string };

const EMPTY_DRAFT: Draft = { share: DEFAULT_SHARE, dropped: [], day: 0, ...BUYER, edited: null };
const STEP: Record<Beat, number> = { today: 1, heard: 1, listing: 2, brief: 3, agent: 4 };

export function autoParts(match: Match, draft: Draft, settings: Settings, day: string) {
  return composeParts({
    match,
    share: draft.share,
    questions: questionsFor(match).filter((q) => !draft.dropped.includes(q.id)),
    day,
    others: LISTINGS.filter((l) => l.kind === "House" && l.id !== match.listing.id).slice(0, 2),
    bedsExact: settings.bedsExact,
  });
}
export const autoMessage = (...args: Parameters<typeof autoParts>) =>
  autoParts(...args)
    .map((p) => p.text)
    .join(" ");

export function Prototype() {
  const [skin, setSkinState] = useState<Skin>("modern");
  const [step, setStep] = useState(1);
  const [view, setView] = useState<View>("brief");
  const [needs, setNeeds] = useState<Needs>(DEFAULT_NEEDS);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [listingId, setListingId] = useState<Listing["id"]>("larkmoor");
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [sent, setSent] = useState<Sent | null>(null);
  const [ready, setReady] = useState(false);
  const introPending = useRef(true);
  const moved = useRef(false);
  // Off where the browser refuses history changes, such as some embedded frames.
  const hasHistory = useRef(true);

  // Both versions have an address: #modern and #homes-system.
  useEffect(() => {
    const read = () => {
      const h = location.hash;
      if (h === "#homes-system" || h === "#modern") setSkinState(h === "#modern" ? "modern" : "current");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const setSkin = (s: Skin) => {
    introPending.current = false;
    setSkinState(s);
    try {
      history.replaceState(history.state, "", s === "modern" ? "#modern" : "#homes-system");
    } catch {
      // Some embedded frames refuse this. The switch still works.
    }
  };

  // Hold the first paint for the font, so the opening animation measures the real layout.
  useEffect(() => {
    let live = true;
    const show = () => live && setReady(true);
    document.fonts.ready.then(show);
    const timer = setTimeout(show, 800);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, []);

  // The browser back button walks back through the screens.
  useEffect(() => {
    try {
      history.replaceState({ ...history.state, step: 1, view: "brief" }, "");
    } catch {
      hasHistory.current = false;
    }
    const onPop = (e: PopStateEvent) => {
      moved.current = true;
      setStep(e.state?.step ?? 1);
      if (e.state?.view) setView(e.state.view);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!moved.current) return;
    window.scrollTo(0, 0);
    // Leave focus alone when the presenter is using the step list.
    if (document.activeElement?.closest("[data-stage]")) return;
    document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  const go = (n: number, v: View = view) => {
    moved.current = true;
    if (hasHistory.current) history.pushState({ ...history.state, step: n, view: v }, "");
    setView(v);
    setStep(n);
  };
  const back = () => {
    if (hasHistory.current) return history.back();
    moved.current = true;
    setStep((n) => Math.max(1, n - 1));
  };
  const compare = (v: View) => {
    if (v === "today") introPending.current = true;
    setView(v);
  };

  const listing = LISTINGS.find((l) => l.id === listingId)!;
  const match = matchListing(listing, needs, settings);
  const questions = questionsFor(match).filter((q) => !draft.dropped.includes(q.id));

  const beat: Beat = step === 1 ? (view === "today" ? "today" : "heard") : step === 2 ? "listing" : step === 3 ? "brief" : "agent";
  const present = (b: Beat) => {
    if (b === beat) return;
    if (b === "today") introPending.current = true;
    if (b === "agent") {
      const day = tourDays()[draft.day].long;
      setSent({ day, message: draft.edited ?? autoMessage(match, draft, settings, day) });
    }
    go(STEP[b], b === "today" ? "today" : "brief");
  };

  const modern = skin === "modern";
  const sent4 = step === 4 ? sent : null;
  const agentQuestions = draft.share.questions ? questions : [];
  const send = (s: Sent) => {
    setSent(s);
    go(4);
  };
  const open = (id: Listing["id"]) => {
    // Edits belong to one agent’s message, so a new home starts fresh.
    if (id !== listingId) setDraft((d) => ({ ...d, edited: null, dropped: [] }));
    setListingId(id);
    go(2);
  };
  const restart = () => {
    setNeeds(DEFAULT_NEEDS);
    setSettings(DEFAULT_SETTINGS);
    setListingId("larkmoor");
    setDraft(EMPTY_DRAFT);
    introPending.current = true;
    go(1, "brief");
  };
  const results = { ready, introPending, needs, settings, setNeeds, setSettings, onOpen: open };
  const message = { match, settings, draft, setDraft, onBack: back, onSend: send };
  const agent = { match, draft, questions: agentQuestions, onBack: back, onRestart: restart };

  return (
    <SkinContext.Provider value={{ skin, setSkin }}>
      <div className={ready ? "" : "invisible"}>
        <Stage beat={beat} onBeat={present} skin={skin} setSkin={setSkin}>
          {/* "Today" is their product, so it always keeps their system. */}
          {step === 1 && (modern && view === "brief" ? <Heard {...results} /> : <HeardScreen {...results} view={view} setView={compare} />)}
          {step === 2 && (modern ? <ListingPage match={match} onBack={back} onAsk={() => go(3)} /> : <ListingScreen match={match} onBack={back} onAsk={() => go(3)} />)}
          {step === 3 && (modern ? <Message {...message} /> : <BriefScreen {...message} />)}
          {sent4 && (modern ? <AgentSide {...agent} sent={sent4} /> : <AgentScreen {...agent} sent={sent4} />)}
        </Stage>
      </div>
    </SkinContext.Provider>
  );
}
