// All listings, people, streets and brokerages here are invented.

export type CriterionId = "type" | "beds" | "price" | "garage" | "office" | "metro";
export type Priority = "must" | "nice";

export type Criterion = {
  id: CriterionId;
  /** "said" = the buyer’s own words. "guess" = Homes Ai filled a gap. */
  source: "said" | "guess";
  why: string;
  options?: { value: number; label: string }[];
};

export type Need = { priority: Priority; removed: boolean };
export type Needs = Record<CriterionId, Need>;
/** `confirmed` lists guesses the buyer has since set themselves. */
export type Settings = { metroMax: number; bedsExact: boolean; confirmed: CriterionId[] };

export const MAX_PRICE = 1_200_000;

export const SENTENCE: { text: string; heard?: CriterionId }[] = [
  { text: "I’m looking for a " },
  { text: "3 bedroom", heard: "beds" },
  { text: " " },
  { text: "house", heard: "type" },
  { text: " in Arlington " },
  { text: "under $1.2 million", heard: "price" },
  { text: ". I work from home so I need a " },
  { text: "home office", heard: "office" },
  { text: ", I want to " },
  { text: "walk to the Metro", heard: "metro" },
  { text: ", and I really want a " },
  { text: "garage", heard: "garage" },
  { text: "." },
];

export const CRITERIA: Criterion[] = [
  { id: "type", source: "said", why: "You said house" },
  { id: "price", source: "said", why: "You said under $1.2 million" },
  { id: "garage", source: "said", why: "You said garage" },
  { id: "office", source: "said", why: "You said home office" },
  {
    id: "beds",
    source: "guess",
    why: "You said 3. I included homes with more.",
    options: [
      { value: 0, label: "3 or more" },
      { value: 1, label: "Exactly 3" },
    ],
  },
  {
    id: "metro",
    source: "guess",
    why: "You said walk. I picked 15 minutes.",
    options: [
      { value: 10, label: "10 min" },
      { value: 15, label: "15 min" },
      { value: 20, label: "20 min" },
    ],
  },
];

export const DEFAULT_NEEDS: Needs = {
  type: { priority: "must", removed: false },
  price: { priority: "must", removed: false },
  garage: { priority: "must", removed: false },
  office: { priority: "must", removed: false },
  beds: { priority: "must", removed: false },
  metro: { priority: "must", removed: false },
};
export const DEFAULT_SETTINGS: Settings = { metroMax: 15, bedsExact: false, confirmed: [] };

/** "unknown" is a first-class answer: the listing does not say, or its sources disagree. */
export type Fact = { value: "yes" | "no" | "unknown"; note: string; ask?: string };

export type Listing = {
  id: "larkmoor" | "tamsin" | "wendell" | "harlan";
  price: number;
  address: string;
  area: string;
  kind: "House" | "Condo";
  beds: number;
  baths: string;
  sqft: number;
  metroMin: number;
  garage: Fact;
  office: Fact;
  highlights: string[];
  about: string;
  details: [string, string][];
  agent: { first: string; name: string; firm: string };
};

export const LISTINGS: Listing[] = [
  {
    id: "larkmoor",
    price: 1_149_000,
    address: "1418 N Larkmoor St",
    area: "Arlington, VA",
    kind: "House",
    beds: 3,
    baths: "2.5",
    sqft: 1940,
    metroMin: 12,
    garage: { value: "no", note: "Driveway fits 3 cars", ask: "is there space to add a garage?" },
    office: {
      value: "unknown",
      note: "The listing doesn’t name one",
      ask: "which room would work as a home office?",
    },
    highlights: ["Wood burning fireplace", "Covered front porch", "Updated kitchen", "Fenced yard"],
    about:
      "A 1940s house with an updated kitchen, a finished lower level and a deep, fenced yard. Original oak floors run through the main level.",
    details: [
      ["Property type", "Single family"],
      ["Year built", "1941"],
      ["Garage", "No"],
      ["Parking", "Driveway, 3 cars"],
      ["Basement", "Finished"],
    ],
    agent: { first: "Dana", name: "Dana Whitlock", firm: "Fernhill Realty" },
  },
  {
    id: "tamsin",
    price: 1_185_000,
    address: "2207 N Tamsin Rd",
    area: "Arlington, VA",
    kind: "House",
    beds: 4,
    baths: "3",
    sqft: 2280,
    metroMin: 19,
    garage: { value: "yes", note: "Attached, 2 cars" },
    office: {
      value: "unknown",
      note: "The listing doesn’t name one",
      ask: "which room would work as a home office?",
    },
    highlights: ["Attached garage", "Main level bedroom", "Two story foyer", "New roof in 2024"],
    about:
      "A brick and stone house with a bedroom on the main level, an attached garage and a two story foyer.",
    details: [
      ["Property type", "Single family"],
      ["Year built", "1999"],
      ["Garage", "Attached, 2 cars"],
      ["Parking", "Garage and driveway"],
      ["Basement", "Partly finished"],
    ],
    agent: { first: "Marcus", name: "Marcus Teal", firm: "Oak & Ninth Homes" },
  },
  {
    id: "wendell",
    price: 1_075_000,
    address: "905 S Wendell Ct",
    area: "Arlington, VA",
    kind: "House",
    beds: 3,
    baths: "2",
    sqft: 1710,
    metroMin: 31,
    garage: {
      value: "unknown",
      note: "Description says yes, property record says no",
      ask: "does it have a garage? The description says yes and the property record says no.",
    },
    office: { value: "yes", note: "Study on the main level" },
    highlights: ["Main level study", "Bay window", "Wide front lawn", "Gas range"],
    about:
      "A brick house with a bay window and a quiet study off the living room. Garage and storage at the rear.",
    details: [
      ["Property type", "Single family"],
      ["Year built", "1988"],
      ["Garage", "No"],
      ["Parking", "Off street"],
      ["Basement", "Unfinished"],
    ],
    agent: { first: "Priya", name: "Priya Lindqvist", firm: "Fernhill Realty" },
  },
  {
    id: "harlan",
    price: 899_000,
    address: "1601 Harlan Blvd, Unit 604",
    area: "Arlington, VA",
    kind: "Condo",
    beds: 3,
    baths: "2",
    sqft: 1480,
    metroMin: 6,
    garage: { value: "yes", note: "1 space in the building garage" },
    office: { value: "yes", note: "Den with a door" },
    highlights: ["6th floor", "Den with a door", "Building garage", "Front desk"],
    about: "A corner condo on the 6th floor with a den, a balcony and one space in the building garage.",
    details: [
      ["Property type", "Condo"],
      ["Year built", "2009"],
      ["Garage", "Building garage, 1 space"],
      ["Parking", "Assigned"],
      ["Basement", "None"],
    ],
    agent: { first: "Theo", name: "Theo Ramsay", firm: "Blue Door Partners" },
  },
];

export const BUYER = { name: "Maya Okafor", email: "maya@example.com" };
