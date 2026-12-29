# CLAUDE.md: bandmaverickpro.com

Last updated: 2026-12-29 (first version: the site builder; publishing comes in its own pull request).

## What this repo is
The website at **bandmaverickpro.com**: a home page plus the four family apps, all on one address so they can pass charts to each other
through the browser's own storage. There is no app code here. Each app is built from its own repo's `main`, by its own scripts, unchanged.

| Address | App | Repo |
|---|---|---|
| `/` | home page: `about.html` from the Band Maverick Pro repo + `home/companions.html` | this one |
| `/app/` | Band Maverick Pro (the hub: songs, set lists, gigs, Stage Mode) | `Setlist-Generator-v3.0.1-bandmgtpro` |
| `/tabs/` | Tab Translator Pro | `Tab-Translator-Pro` |
| `/write/` | Chord Sheet Maker | `chord-sheet-maker` |
| `/charts/` | Chord Sheet Maker Pro | `chord-sheet-maker-pro` |

## Rules
- **The paths live in the family contract** (`SITE_PATHS` in `chord-sheet-maker/src/family/familyContract.ts`, copied into every app). `APPS` in
  `scripts/site.mjs` must agree; the build stops if an app's contract doesn't.
- **Never put the domain on an app's repo or on a `quantumq1981.github.io` repo.** The first cuts that app off from the others. The second turns
  every old address into a redirect, and songs are saved in the browser per address, so they would be out of reach.
- The old addresses keep working. Saved work doesn't follow by itself: a "Move my songs" page is still to be built, and comes before the domain
  is announced.
- To change the words on the home page, edit `about.html` in the Band Maverick Pro repo. If its links or `<main>` change shape, the build says so.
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
