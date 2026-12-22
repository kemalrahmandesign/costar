import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import heroDay from "@/assets/case/hero-day.webp";
import heroDusk from "@/assets/case/hero-dusk.webp";
import modernAgent from "@/assets/case/modern-agent.webp";
import modernHeard from "@/assets/case/modern-heard.webp";
import modernListing from "@/assets/case/modern-listing.webp";
import modernMessage from "@/assets/case/modern-message.webp";
import theirsHeard from "@/assets/case/theirs-heard.webp";
import theirsListing from "@/assets/case/theirs-listing.webp";
import { LINKS } from "@/lib/links";
import { Label } from "./hero/Label";
import { PhoneShot } from "./PhoneShot";

const REEL = "https://www.instagram.com/reel/DN0aUfNxInj/";
const INMAN = "https://www.inman.com/2026/02/17/homes-com-moves-toward-filterless-search-with-ai-assistant/";

const TEST: { did: string; said: string; gap: string }[] = [
  { did: "I typed one sentence with six needs in it.", said: "There are 4 properties.", gap: "It had turned “walk to the Metro” into a 15 minute walk by itself. A good guess, but I had to open the filters to find it." },
  { did: "I looked at the four homes.", said: "Condo, condo, condo, condo.", gap: "I asked for a house. Nothing said that part had been dropped." },
  { did: "I asked if it had dropped anything.", said: "There are 5 properties.", gap: "It added one house and never answered the question." },
  { did: "I opened the house.", said: "Garage: No", gap: "The filter still said “Must Have Garage”." },
  { did: "I went to message the agent.", said: "Is this home still available?", gap: "An empty box and four stock questions. Nothing I’d said came with me." },
];

const COST = [
  { who: "The buyer", what: "finds out about the garage at the tour, after giving up a Saturday." },
  { who: "The agent", what: "gets “Is this still available?” from someone who already knows exactly what they need." },
  { who: "Homes.com", what: "did the hard part, understanding a messy sentence, and gets no credit for it. One silent miss makes every other result look doubtful." },
];

const DECISIONS: { title: string; why: string; not: string; shot: StaticImageData; alt: string; ground: string; at: string }[] = [
  {
    title: "Write back what it heard, and mark the guesses.",
    why: "I never said 15 minutes. If I can’t see the guess, I can’t fix it. Change it to 20 and a different house, one with a garage, moves to the top. That is a big difference to hide in a filter panel.",
    not: "a confidence score. Nobody knows what to do with “82% sure”. Everybody knows what to do with “15 min walk, my guess”.",
    shot: modernHeard,
    alt: "The search written back as a sentence, with two guesses highlighted",
    ground: "bg-secondary",
    at: "object-top",
  },
  {
    title: "Say what’s missing before the price.",
    why: "Today a home that fails a must-have looks the same as one that passes. So the miss is the headline. “Not mentioned” gets its own treatment, because a listing that never names an office is not the same as a house without one.",
    not: "hiding homes that miss. No house in my example has everything, so the page would be empty, and plenty of people would trade a garage for a shorter walk.",
    shot: modernListing,
    alt: "A listing that says No garage, then asks which room works as an office",
    ground: "bg-sky",
    at: "object-bottom",
  },
  {
    title: "Carry it to the agent, minus the budget.",
    why: "Open questions become the message, already written. Max budget stays with the buyer unless they move it across, because the listing agent works for the seller.",
    not: "sending everything for them. It’s faster, and it gives away the one number a buyer should keep.",
    shot: modernMessage,
    alt: "A drafted message with two zones: Dana sees, and Stays with you",
    ground: "bg-mist",
    at: "object-bottom",
  },
  {
    title: "Show the agent’s side too.",
    why: "An honest search only pays off if the agent gets something better out of it. Two real questions and a day to visit is a better start than a stock line.",
    not: "telling the agent something was held back. That would leak the budget by another door.",
    shot: modernAgent,
    alt: "The agent’s view, with the buyer’s two questions and a tour day",
    ground: "bg-sky",
    at: "object-top",
  },
];

const SYSTEMS: [string, string][] = [
  ["The filters became a sentence.", "Six boxes read like a form. A sentence reads like what you said, which is the whole idea."],
  ["The score became a headline.", "“4 of 6” makes you work out what’s wrong. “No garage. Ask about the office.” just tells you."],
  ["Same colors, clearer jobs.", "Both versions use Homes.com’s orange and navy. In this one, orange is only for the button that moves you forward, and pale blue marks a guess to check."],
  ["The borders went, the photos grew.", "Most of what made it feel dated was boxes inside boxes. Space does that job now."],
];

const PLACED: { n: number; x: number; y: number; name: string; theirs: string; mine: string; why: string }[] = [
  { n: 1, x: 43, y: 33, name: "The word behind the roof", theirs: "The Zillow logo, which is already in the nav.", mine: "The subject of the page.", why: "The depth is the best idea on that page, so I kept it. But a logo shown twice says nothing. Mine names the subject, and the line on the terrace makes the promise." },
  { n: 2, x: 62, y: 12, name: "The empty sky", theirs: "A date and three small links.", mine: "Nothing by day. The answers at dusk.", why: "The word needs quiet around it, and the answers need somewhere to land. The same space does both jobs." },
  { n: 3, x: 23, y: 84, name: "The headline", theirs: "A line about costs, over the pool.", mine: "“Know what’s missing before you visit.”", why: "It’s plain stone, so dark text reads with no box behind it. You go from the word, down the house, to this." },
  { n: 4, x: 74, y: 86, name: "The search field", theirs: "Not on the first screen. Social icons are.", mine: "Bottom right, the brightest thing on the stone.", why: "It’s what people came for, so it comes straight after the promise. On Homes.com, Homes Ai opens from an icon in the search bar, as Inman reported at launch. I gave it the whole bar." },
];

const LOWER: { name: string; theirs: string; mine: string; why: string }[] = [
  { name: "Four big words", theirs: "Homes. Loans. Agents. Tours.", mine: "One house, shown twice.", why: "My first version copied this: four big words of my own and a stack of cards. It looked good and explained nothing, so I cut it. The same house with and without one line makes the point by itself." },
  { name: "The rows that open", theirs: "Four apartments under the title “Our Services”.", mine: "Four homes, each labeled with its catch.", why: "I love the photo opening inside the name, so I kept it. It opens to what fits, what doesn’t and what to ask." },
];

const DOUBTS = [
  ["It treats a symptom.", "If the listing data is wrong, this is wrong with confidence. One of my sample homes has a garage in the description and none in the property record. I can show that conflict. I can’t fix it."],
  ["Honesty may cost clicks.", "“No garage” could turn someone away from a house they’d have loved in person."],
  ["Agents may hate it.", "They pay to be there, and I’m putting a miss on their listing. I’d show it only to the buyer, and word it as the buyer’s needs, never as a verdict on the house."],
  ["It gives agents homework.", "If the questions go unanswered, buyers will learn not to ask."],
  ["It’s one person’s afternoon.", "Two searches, signed out. That’s enough to find a problem. It isn’t enough to know how common it is."],
];

export function CaseStudy() {
  return (
    <div className="font-modern bg-white text-[18px] font-normal leading-[1.5] text-ink">
      <header className="overflow-hidden bg-sky">
        <nav aria-label="Pages" className={`${wide} flex items-center justify-between pt-4 text-[16px] font-medium md:pt-6`}>
          <a href={LINKS.hero} className="flex min-h-11 items-center font-display text-[20px] tracking-[-0.02em]">The Brief</a>
          <div className="flex items-center gap-5 md:gap-8">
            <a href={LINKS.hero} className="flex min-h-11 items-center hover:underline hover:underline-offset-4">Home page</a>
            <a href={LINKS.app} className="flex min-h-11 items-center rounded-full bg-ink px-5 text-white hover:bg-[#2a2e33]">Prototype</a>
          </div>
        </nav>
        <div className={`${wide} grid gap-12 pt-14 md:grid-cols-[minmax(0,1fr)_auto] md:gap-16 md:pt-16`}>
          <div className="md:pb-20 md:pt-10">
            <h1 className="text-balance font-display text-[clamp(44px,6.6vw,104px)] font-medium leading-[0.96] tracking-[-0.045em]">I asked for a garage. It found me a house without one.</h1>
            <p className="mt-8 max-w-[46ch] text-pretty text-[clamp(19px,1.6vw,23px)] leading-[1.4]">
              The filter said “Must Have Garage”. The property data said “Garage: No”. Nothing on the page pointed it out. The Brief is my fix for Homes Ai: show what it heard, admit what a home is missing, and carry that to the agent.
            </p>
            <p className="mt-6 text-[16px]">Kemal Rahman, December 2026</p>
          </div>
          <PhoneShot src={modernListing} alt="The Brief’s listing page, which leads with No garage" className="mx-auto -mb-56 w-[300px] md:-mb-40 md:w-[340px]" />
        </div>
      </header>

      <main>
        <Section title="What happened" lead="The AI understood me. It just never told me what it did with that.">
          <ol className="border-b border-mercury">
            {TEST.map((t) => (
              <li key={t.did} className="grid gap-x-10 gap-y-2 border-t border-mercury py-7 md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,4fr)] md:items-baseline">
                <p>{t.did}</p>
                <p className="text-balance font-display text-[clamp(28px,3vw,46px)] font-medium leading-[1.05] tracking-[-0.03em]">{t.said}</p>
                <p className="text-pretty">{t.gap}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-[62ch] text-pretty">
            To be fair, I ran it again in Bethesda and it did much better: ten results, and the ones I could see were all houses. But I’d asked for a garage and a finished basement, and of the nine I checked, one had no garage and one had an unfinished basement. So the search mostly works. The problem is that it never tells you when it’s guessing, or when a home falls short.
          </p>
        </Section>

        <section className="bg-secondary py-24 text-white md:py-32">
          <div className={wide}>
            <h2 className="text-[20px] font-medium">Why it matters</h2>
            <dl className="mt-10 space-y-10 md:space-y-14">
              {COST.map((c) => (
                <div key={c.who} className="grid gap-x-10 gap-y-1 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
                  <dt className="pt-1 text-[#c5d7ea]">{c.who}</dt>
                  <dd className="text-balance font-display text-[clamp(26px,3.2vw,48px)] font-medium leading-[1.1] tracking-[-0.03em]">{c.what}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Section title="What I changed, and why" lead="Four decisions, and what I turned down each time.">
          <div className="space-y-20 md:space-y-28">
            {DECISIONS.map((d, i) => (
              <article key={d.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
                <div className={`flex h-[440px] justify-center overflow-hidden rounded-[32px] md:h-[560px] ${d.ground} ${d.at === "object-top" ? "items-start pt-12" : "items-end pb-12"} ${i % 2 ? "md:order-2" : ""}`}>
                  <PhoneShot src={d.shot} alt={d.alt} className="w-[300px] shrink-0 md:w-[340px]" />
                </div>
                <div>
                  <h3 className={h3}>{d.title}</h3>
                  <p className="mt-6 max-w-[50ch] text-pretty">{d.why}</p>
                  <p className="mt-4 max-w-[50ch] text-pretty"><b className="font-medium">I turned down</b> {d.not}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-20 max-w-[62ch] text-pretty">
            One rule came from building it. In my sample data a condo matches five of the six needs, more than any house. Score alone would have put it first, which is exactly what annoyed me on the real site. So “house” rules homes out instead of costing them a point, and the page says that one condo was left out.
          </p>
        </Section>

        <section className="bg-mist py-24 md:py-32">
          <div className={wide}>
            <h2 className={h2}>One idea in two design systems</h2>
            <p className="mt-6 max-w-[58ch] text-pretty">
              I built it first with Homes.com’s own colors, type and components, to show it could ship there. It worked, and it looked like paperwork. So I built it again with the same homes, the same photos and the same logic, and changed only how it looks and reads.
            </p>
            <div className="mt-14 grid gap-x-16 gap-y-14 lg:grid-cols-2">
              <Pair name="In Homes.com’s system" a={theirsHeard} b={theirsListing} />
              <Pair name="In a modern system" a={modernHeard} b={modernListing} />
            </div>
            <dl className="mt-20 grid gap-x-16 gap-y-10 md:grid-cols-2">
              {SYSTEMS.map(([t, d]) => (
                <div key={t}>
                  <dt className="font-display text-[26px] font-medium leading-tight tracking-[-0.02em]">{t}</dt>
                  <dd className="mt-2 max-w-[48ch] text-pretty">{d}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-14 max-w-[62ch] text-pretty">
              <b className="font-medium">What the modern one costs:</b> bigger photos mean more scrolling, a sentence is harder to scan than chips once you have fifteen needs, and every component is new. If I had to ship next month, I’d ship the first one and borrow the headline and the sentence from the second.
            </p>
          </div>
        </section>

        <Section title="The hero page" lead="What I took from the reference, and what I moved.">
          <p className="-mt-6 mb-12 max-w-[62ch] text-pretty">
            The starting point was a <a href={REEL} className={link}>Zillow concept shared by web.design.trends on Instagram</a>. It’s beautiful, and the word sitting behind the house is why. It’s also decoration: the first screen never says what you can do there. I kept the look and gave each part something to do.
          </p>
          <figure className="relative">
            <Image src={heroDay} alt="The hero by day: the word homes behind a modern house, with a headline and a search field on the terrace" className="block w-full rounded-[20px] md:rounded-[32px]" />
            {PLACED.map((p) => (
              <span key={p.n} aria-hidden style={{ left: `${p.x}%`, top: `${p.y}%` }} className="absolute grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-[13px] font-medium text-white ring-2 ring-white/50 md:ring-4 md:size-10 md:text-[17px]">{p.n}</span>
            ))}
          </figure>
          <Compare rows={PLACED} />
          <figure className="mt-20">
            <Image src={heroDusk} alt="The hero at dusk: the bedroom is lit, the louvered room is dark, and three labels read 3 bedrooms, No garage and Home office?" className="block w-full rounded-[20px] md:rounded-[32px]" />
          </figure>
          <div className="mt-10 grid gap-x-16 gap-y-8 md:grid-cols-2">
            <h3 className={h3}>Pressing the button turns the lights on.</h3>
            <p className="max-w-[56ch] text-pretty">
              The reference scrolls past the house. Mine asks it a question. Rooms the listing can back up light up. The louvered room stays dark, because nobody has said what it is. “No garage” points at a blank stone wall. It’s the whole product in one move, before you’ve read a paragraph.
            </p>
          </div>
          <Compare rows={LOWER} />
          <p className="mt-6 text-[15px] text-quiet">Homes Ai icon: <a href={INMAN} className={link}>Inman, February 2026</a>.</p>
          <p className="mt-14 max-w-[62ch] text-pretty">
            <b className="font-medium">Where the reference is better:</b> it’s quicker to get through. My scene takes three screens of scrolling, so the field works from the start and the rest is optional. And palm trees have nothing to do with Arlington. A real version would use a home from the area you’re searching.
          </p>
        </Section>

        <section className="bg-sky py-24 md:py-32">
          <div className={wide}>
            <h2 className={h2}>Where this could be wrong</h2>
            <ul className="mt-14 grid gap-x-16 gap-y-10 md:grid-cols-2">
              {DOUBTS.map(([t, d]) => (
                <li key={t}>
                  <h3 className="font-display text-[26px] font-medium leading-tight tracking-[-0.02em]">{t}</h3>
                  <p className="mt-2 max-w-[48ch] text-pretty">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Section title="How I’d find out" lead="Half the buyers in one metro see the sentence and the misses. The other half see today’s page.">
          <div className="grid gap-x-16 gap-y-8 md:grid-cols-2">
            <p className="max-w-[52ch] text-pretty">I’d watch tour requests per home viewed, how often agents reply, and how often people fix a guess. Total messages may fall while good ones rise, so I’d track both and not panic at the first.</p>
            <p className="max-w-[52ch] text-pretty"><b className="font-medium">I’d call it a failure if</b> people skip the homes that admit a miss and don’t open others in their place. Anything the message says about a buyer also needs a fair housing review before it goes near a real agent.</p>
          </div>
        </Section>

        <section className="bg-secondary pb-28 pt-24 text-white">
          <div className={`${wide} flex flex-col gap-10 md:flex-row md:items-end md:justify-between`}>
            <div>
              <h2 className="font-display text-[clamp(42px,6vw,92px)] font-medium leading-[0.98] tracking-[-0.045em]">Try it yourself</h2>
              <p className="mt-5 max-w-[40ch] text-pretty text-[clamp(18px,1.5vw,22px)] leading-[1.4]">Change the walk from 15 minutes to 20. A house with a garage moves to the top.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href={LINKS.app} className="flex min-h-14 items-center rounded-full bg-primary px-7 text-[17px] font-medium text-black outline-white hover:bg-sorbus">Open the prototype</a>
              <a href={LINKS.hero} className="flex min-h-14 items-center rounded-full border border-white/50 px-7 text-[17px] font-medium outline-white hover:bg-white/10">Back to the home page</a>
            </div>
          </div>
        </section>
      </main>
      <Label />
    </div>
  );
}

const wide = "mx-auto w-full max-w-[1440px] px-5 md:px-10";
const h2 = "text-balance font-display text-[clamp(38px,5vw,76px)] font-medium leading-none tracking-[-0.04em]";
const h3 = "text-balance font-display text-[clamp(28px,3vw,44px)] font-medium leading-[1.05] tracking-[-0.03em]";
const link = "underline decoration-1 underline-offset-4 hover:decoration-2";

function Section({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <section className="py-24 md:py-32">
      <div className={wide}>
        <h2 className={h2}>{title}</h2>
        <p className="mb-14 mt-6 max-w-[44ch] text-pretty text-[clamp(20px,1.8vw,26px)] leading-[1.35]">{lead}</p>
        {children}
      </div>
    </section>
  );
}

function Pair({ name, a, b }: { name: string; a: StaticImageData; b: StaticImageData }) {
  return (
    <figure>
      <figcaption className="mb-5 font-medium">{name}</figcaption>
      <div className="grid grid-cols-2 gap-4 md:gap-6">
        <Image src={a} alt={`Search results. ${name}.`} className="block w-full rounded-[18px] shadow-[0_8px_30px_rgb(17_19_21/0.12)] md:rounded-[28px]" />
        <Image src={b} alt={`Listing page. ${name}.`} className="block w-full rounded-[18px] shadow-[0_8px_30px_rgb(17_19_21/0.12)] md:rounded-[28px]" />
      </div>
    </figure>
  );
}

function Compare({ rows }: { rows: { n?: number; name: string; theirs: string; mine: string; why: string }[] }) {
  return (
    <ul className="mt-12 border-b border-mercury">
      {rows.map((r) => (
        <li key={r.name} className="grid gap-x-10 gap-y-4 border-t border-mercury py-8 md:grid-cols-[minmax(0,4fr)_minmax(0,3fr)_minmax(0,3fr)_minmax(0,5fr)]">
          <h4 className="flex gap-3 text-balance font-display text-[24px] font-medium leading-tight tracking-[-0.02em]">
            {r.n && <span className="-mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[15px] tracking-normal text-white">{r.n}</span>}
            {r.name}
          </h4>
          <p><span className="block text-[15px] text-quiet">The reference</span>{r.theirs}</p>
          <p><span className="block text-[15px] text-quiet">Mine</span>{r.mine}</p>
          <p className="text-pretty md:pt-[1.35em]">{r.why}</p>
        </li>
      ))}
    </ul>
  );
}
