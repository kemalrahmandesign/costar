# The Brief

An unsolicited concept by Kemal Rahman. Not affiliated with Homes.com.

| Page | What it is |
|---|---|
| `/prototype/` | The prototype. Four mobile screens: what the AI heard, a listing matched to it, a message to the listing agent, and what that agent receives |
| `/` | The home page. A scene that goes from midday to dusk and labels what a home has and lacks, then a before and after, how it works, and four homes |
| `/case-study/` | What happened, what changed and why, what was turned down, and where it could be wrong |

The prototype comes in two design systems with the same homes, photos and logic. `/prototype/#modern` opens the modern one and `/prototype/#homes-system` opens the one built from Homes.com's own tokens. All data is invented. Nothing is sent or stored.

```bash
npm install
npm run dev
```

On screens 1024px and wider, the prototype sits beside presenting notes. Use the left and right arrow keys, or the step list, to move. Phones get only the prototype.

## Deploy

Every push runs the tests and deploys to GitHub Pages: https://kemalrahmandesign.github.io/costar/

The build is a static site in `out/`. For a subfolder such as `/brief`, set the base path:

```bash
BASE_PATH=/brief npm run build
```

For three HTML files that open on their own, without a server:

```bash
npm run build:single
```

Set `LINKS` to a JSON string of `app`, `hero` and `why` addresses if the three files will live at different links.

`noindex` is set in the page metadata.

## Check

```bash
npm test
npm run typecheck
```

`npm run capture` retakes the case study pictures from a build served on port 4173.
