import type { Metadata } from "next";
import { CaseStudy } from "@/components/CaseStudy";

export const metadata: Metadata = { title: "The Brief, case study: a concept by Kemal Rahman" };

export default function Page() {
  return <CaseStudy />;
}
