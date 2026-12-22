import { LINKS } from "@/lib/links";
import { Label } from "./Label";
import { RankedHomes } from "./RankedHomes";
import { Scene } from "./Scene";
import { SameHouse } from "./SameHouse";
import { Steps } from "./Steps";

export function Hero() {
  return (
    <div className="font-modern bg-ink font-normal text-ink">
      <main className="overflow-x-clip">
        <Scene />
        <SameHouse />
        <Steps />
        <RankedHomes />
      </main>
      <footer className="bg-secondary px-5 pb-24 pt-20 text-white md:px-10">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-[clamp(42px,6vw,92px)] font-medium leading-[0.98] tracking-[-0.045em]">Try it yourself</h2>
            <p className="mt-5 max-w-[40ch] text-pretty text-[clamp(18px,1.5vw,22px)] leading-[1.4]">Change the walk from 15 minutes to 20. A house with a garage moves to the top.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={LINKS.app} className="flex min-h-14 items-center rounded-full bg-primary px-7 text-[17px] font-medium text-black outline-white hover:bg-sorbus">Open the prototype</a>
            <a href={LINKS.why} className="flex min-h-14 items-center rounded-full border border-white/50 px-7 text-[17px] font-medium outline-white hover:bg-white/10">Read the case study</a>
          </div>
        </div>
        <p className="mx-auto mt-16 max-w-[1360px] text-[14px] text-[#c5d7ea]">The house and landscape are AI generated. Listings, people and streets are invented. Listing photos are from Unsplash.</p>
      </footer>
      <Label />
    </div>
  );
}
