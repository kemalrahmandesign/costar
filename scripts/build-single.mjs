// Builds each page as one self-contained HTML file: single/<name>.html
// Links between the shared pages come from LINKS, a JSON string of { app, hero, why }.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";

const PAGES = [
  {
    name: "app",
    title: "The Brief: a concept by Kemal Rahman",
  },
  {
    name: "hero",
    title: "The Brief: hero page",
  },
  {
    name: "case-study",
    title: "The Brief: case study",
  },
];

mkdirSync("single", { recursive: true });
execFileSync("npx", ["tailwindcss", "-i", "app/globals.css", "-o", "single/tmp.css", "--minify"], { stdio: "inherit" });
const css = readFileSync("single/tmp.css", "utf8");
rmSync("single/tmp.css");
const fonts = "Outfit:wght@100..900&family=Funnel+Display:wght@300..800&family=Funnel+Sans:wght@300..800";

await Promise.all(
  PAGES.map(async ({ name, title }) => {
    const js = await build({
      entryPoints: [`scripts/single/${name}.tsx`],
      bundle: true,
      minify: true,
      write: false,
      format: "iife",
      target: "es2022",
      jsx: "automatic",
      loader: { ".jpg": "dataurl", ".webp": "dataurl" },
      define: {
        "process.env.NODE_ENV": '"production"',
        "process.env.NEXT_PUBLIC_BASE_PATH": '""',
        "process.env.NEXT_PUBLIC_LINKS": JSON.stringify(process.env.LINKS ?? '{"app":"app.html","hero":"hero.html","why":"case-study.html"}'),
      },
      alias: { "next/image": resolve("scripts/image-shim.tsx"), "@": resolve(".") },
    });
    const code = js.outputFiles[0].text.replaceAll("</script", "<\\/script");
    writeFileSync(
      `single/${name}.html`,
      `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="description" content="Unsolicited concept by Kemal Rahman. Not affiliated with Homes.com.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${fonts}&display=swap">
<style>:root{color-scheme:light;--font-outfit:"Outfit";--font-funnel-display:"Funnel Display";--font-funnel-sans:"Funnel Sans"}${css}</style>
</head>
<body><div id="root"></div><script>${code}</script></body>
</html>
`,
    );
    console.log(`single/${name}.html written`);
  }),
);
