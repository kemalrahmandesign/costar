import type { Metadata, Viewport } from "next";
import { Funnel_Display, Funnel_Sans, Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const funnelDisplay = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display", display: "swap" });
const funnelSans = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://kemalrahmandesign.github.io"),
  title: "The Brief: an unsolicited concept by Kemal Rahman",
  description: "Ask for a garage, and find out if there isn’t one. Unsolicited concept by Kemal Rahman. Not affiliated with Homes.com.",
  openGraph: { type: "website", siteName: "The Brief" },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: false, nocache: true },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${funnelDisplay.variable} ${funnelSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
