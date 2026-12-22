/** Where the three pages live. The shared builds pass their own addresses in. */
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const shared = process.env.NEXT_PUBLIC_LINKS;

export const LINKS: { app: string; hero: string; why: string } = shared
  ? JSON.parse(shared)
  : { app: `${base}/prototype/`, hero: `${base}/`, why: `${base}/case-study/` };
