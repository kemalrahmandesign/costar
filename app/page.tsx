import type { Metadata } from "next";
import { Hero } from "@/components/hero/Hero";

export const metadata: Metadata = { title: "The Brief: know what’s missing before you visit. A concept by Kemal Rahman" };

export default function Page() {
  return <Hero />;
}
