# Band Maverick Pro

The home of Band Maverick Pro: plan the gig, write the charts and run the set from one place. Free in your browser, online or offline.

Band Maverick Pro helps the person who leads the band: set lists, charts,
rehearsal notes, gigs and a live stage view, in one place.

This repository is the website at bandmaverickpro.com. It publishes the
home page and four apps that work together:

- **Band Maverick Pro**: songs, set lists, gigs, venues and Stage Mode
- **Tab Translator Pro**: reads tabs, scores, scans and recordings
- **Chord Sheet Maker**: writes and edits scores and tab
- **Chord Sheet Maker Pro**: finishes, prints and performs chord charts

Everything runs in your browser. Your songs stay on your device.

## Build and check

```bash
npm test                                                        # no install needed
node scripts/assemble.mjs <folder with the four repos> <outDir>  # builds the whole site
```

The site is built and published from `.github/workflows/site.yml`: on a push to `main`, by hand, and within about an hour of a change in any of the four apps.
`CLAUDE.md` has the rules, above all: never put the domain on an app's own repository.

© 2026 ZembaMusicCo. All rights reserved.
