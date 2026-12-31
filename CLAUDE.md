# CLAUDE.md: bandmaverickpro.com

Last updated: 2026-12-31 (**what to do next: `docs/NEXT-STEPS-2026-12-31.md`**; before that 2026-12-30: logo inside the page, close-up pictures and a top bar on phones; before that the main app is orange too, see the design fix list; before that the three chart apps in the owner's words; before that 2026-12-29: front page redesign from the owner's design fix list; before that the domain is live with HTTPS; before that its own front page; before that the publishing workflow and the site builder).

## What this repo is
The website at **bandmaverickpro.com**: a home page plus the four family apps, all on one address so they can pass charts to each other
through the browser's own storage. There is no app code here. Each app is built from its own repo's `main`, by its own scripts, unchanged.

| Address | App | Repo |
|---|---|---|
| `/` | front page: `home/index.html` | this one |
| `/app/` | Band Maverick Pro (the hub: songs, set lists, gigs, Stage Mode) | `Setlist-Generator-v3.0.1-bandmgtpro` |
| `/tabs/` | Tab Translator Pro | `Tab-Translator-Pro` |
| `/write/` | Chord Sheet Maker | `chord-sheet-maker` |
| `/charts/` | Chord Sheet Maker Pro | `chord-sheet-maker-pro` |

## Rules
- **The paths live in the family contract** (`SITE_PATHS` in `chord-sheet-maker/src/family/familyContract.ts`, copied into every app). `APPS` in
  `scripts/site.mjs` must agree; the build stops if an app's contract doesn't.
- **Never put the domain on an app's repo or on a `quantumq1981.github.io` repo.** The first cuts that app off from the others. The second turns
  every old address into a redirect, and songs are saved in the browser per address, so they would be out of reach.
- The old addresses keep working. Saved work doesn't follow by itself: `/app/move.html` ("Move my songs") brings it over.
- **Front page = `home/index.html`**, the owner's words. It borrows the fonts and icons from `/app/assets/`. The musicians' story is a
  different page, `/app/about.html`, edited in the Band Maverick Pro repo.
- **Design fix list, checked off:** `docs/DESIGN-FIX-LIST-2026-12-29.md`. The chart apps' shared look: `docs/FAMILY-DESIGN.md` in their repos.
- **The logo is inside the published page** (`inlineImage` in `site.mjs` fills `<img data-inline>` at build time). Preloading didn't help: the 135 KB file
  still came 1.6 s after the words on slow 4G (now together). `home/img/logo.webp` (26 KB) is the app's logo laid on black at 768 px, so it only
  works on a black background; make it again if the logo changes. A test keeps it small.
- **Top bar** (`.bar`): Features, Apps, Start Free; stays at the top under 960 px, sits beside the logo above that.
- **Pictures** (`home/img/`) are real screens, taken by `node scripts/shots.cjs <built site>`: a whole screen (desktop hero) and a `-close` one
  (phone and tablet hero, all app cards), cut so its text can be read at phone width. Take them again when an app's look changes. `assemble.mjs` copies all of `home/`.
- Front page: tools grouped Learn / Chart / Book / Play it on the "sheet of paper"; the marker script is for handwritten notes only (set list, picture captions, app notes).
  The room finder covers the Las Vegas area only, and the page says so.
- **The three chart apps** (2026-12-30, the owner's lockup): Tab Translator Pro *reads it*, Chord Sheet Maker *shapes it*, Chord Sheet Maker Pro *runs the show*; "No save. No reopen. Just play."
  Each card: verb, slogan, then what it opens and does. Those lists were checked against the apps; keep them true when a format or tool changes.
- **Only say what is true today.** The owner's draft said "Start Free Trial" (the app is free, there is no trial to end), that musicians are assigned
  to gigs (not built yet) and that chords come "instantly" (minutes for a song). Bring those words back when they hold.
- A quotation under a real person's name needs the exact words and a source. Henley's is from *Charlie Rose*, 13 March 2001 (checked in the
  captions, youtube.com/watch?v=v-9JEftRKtU). The owner's summary of the interview stands under it as a summary, never in quotation marks.
- Only the search and link-preview addresses in `<head>` are rewritten. Never rewrite script text: the contract names the old address on purpose.

## Build and check
```
npm test                                         # pure rules, no install needed
node scripts/assemble.mjs <folder with the four repos> <outDir>   # about 20 s once their dependencies are installed
```
The build fails on a missing file, an app that doesn't know these paths, or a site near GitHub's 1 GB limit (110 MB today).
Whole trip in a real browser on the real host name, from Band Maverick Pro's `tools/ui-audit`:
`node hub-e2e.js --site <outDir>` (song, other app, Save, sheet, Stage Mode, at 390, 820 and 1366 px).
`scripts/changed.mjs` tells the scheduled run whether an app has moved on since the site was published (`versions.json`).

## Publishing (`.github/workflows/site.yml`)
- Runs on a push to `main`, by hand (Actions → Site → Run workflow), and hourly **only when an app's `main` has moved on**. Pull requests build
  the site but don't publish it. An app's merge is therefore on the site within about an hour; run it by hand to have it at once.
- Needs Settings → Pages → Source: **GitHub Actions** (the owner sets it). The custom domain is set on the same page, not in a `CNAME` file.
- GitHub turns scheduled runs off after 60 days without activity in this repo; a push or a click on Enable turns them on again.
- **Live at `https://bandmaverickpro.com` since 2026-12-29**, HTTPS enforced. DNS at IONOS: four A records (185.199.108–111.153), `www` CNAME to
  `quantumq1981.github.io`, no AAAA; MX and TXT are the owner's mail and stay. Don't remove the custom domain on the Pages page: the certificate would have to be issued again.
- `quantumq1981.github.io/bandmaverickpro.com/` redirects to the domain. Pages may serve a saved copy for about 10 minutes after a change.
- Session handoff for the whole family: Band Maverick Pro's `CLAUDE.md` §0.
