// Retakes the share image and the case study pictures from a running build: npm run capture
// Needs Playwright and ffmpeg on the machine, and the site on localhost:4173.
import { execFileSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const tmp = mkdtempSync(join(tmpdir(), "shots-"));
const URL = "http://localhost:4173";
const browser = await chromium.launch();

async function phone(hash, name) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 2 });
  await page.goto(`${URL}/prototype/${hash}`);
  await page.waitForTimeout(5200);
  const box = await page.locator("[data-framed]").boundingBox();
  const clip = { x: box.x + 10, y: box.y + 10, width: 390, height: 844 };
  for (const beat of ["heard", "listing", "message", "agent"]) {
    await page.addStyleTag({ content: "[data-framed] > div { clip-path: none !important; }" });
    await page.screenshot({ path: `${tmp}/${name}-${beat}.png`, clip });
    if (beat !== "agent") await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(1300);
  }
}
async function hero() {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
  await page.goto(`${URL}/`);
  await page.waitForTimeout(4600);
  await page.screenshot({ path: `${tmp}/hero-day.png` });
  await page.evaluate(() => scrollTo(0, document.querySelector(".hero-wrap").offsetHeight - innerHeight));
  await page.waitForTimeout(2800);
  await page.screenshot({ path: `${tmp}/hero-dusk.png` });
}
/** The picture that shows when the link is shared. */
async function share() {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`${URL}/`);
  await page.addStyleTag({ content: "header nav, header p { display: none !important; }" });
  await page.waitForTimeout(5200);
  await page.screenshot({ path: "app/opengraph-image.jpg", type: "jpeg", quality: 86 });
}
await Promise.all([share(), phone("#modern", "modern"), phone("#homes-system", "theirs"), hero()]);
await browser.close();
for (const n of ["modern-heard", "modern-listing", "modern-message", "modern-agent", "theirs-heard", "theirs-listing", "hero-day", "hero-dusk"])
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", `${tmp}/${n}.png`, "-c:v", "libwebp", "-quality", "82", `assets/case/${n}.webp`]);
