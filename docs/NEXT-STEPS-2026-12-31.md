# Next steps (checked 2026-12-31)

From the markdown files of all five repos, plus running Chord Sheet Maker Pro and Tab Translator Pro in a browser (Chromium, built site).
Nothing here was checked on a real iPhone or iPad.

## Works
- Unit tests: Pro 1,188 of 1,188; Tab Translator Pro's whole suite passes. Tab Translator Pro → Pro chart contract: 0 of 217 parts fail.
- Song → other app → Save to Band Maverick Pro → Stage Mode, for all three chart apps, at 390 and 1366 px.
- Pro: Guitar Pro 3 to 7, GPX, Power Tab, MusicXML and the Muscriptor zip import without errors; the key change moves the chords and Undo is
  exact; the Tools rows that stay in Pro open; PDF, PNG, MusicXML, ChordPro and fake-book exports download; no sideways page scrolling at
  390, 820 and 1366 px. Not run: Copy text (clipboard blocked in the test browser), Import Details, and the rows that leave the app.
- Tab Translator Pro: opening files, navigation, note editor, library, restore after a crash, tab view, voicings, lyrics, practice loop, live chords.

## Fix first
### 1. Pro reads Ultimate Guitar PDFs badly
16 PDFs from Pro's own `src/`, imported in the app. 15 import; one (`Robben Ford - Aint Got Nothin But The Blues.pdf`, no text in it) is
refused with a plain message, which is right.

| File | Pro today | The engine Pro already ships (`pdfChordPages`) |
|---|---|---|
| Haitian Divorce | title "X X 7 7 X X 7 7 …", 220 "chords" incl. tuning letters | right title, 112 chords, 102 of 102 bar numbers agree |
| I Ain't Got Nothin' | blank title, starts "A Go B e B" | right title, 165 chords |
| Peg | blank title, starts "e g e e D" | right title, 92 chords |
| Love and Happiness | 54 fake sections named "X X X" | 125 bars, 6 chords |
| Black Velvet, Now's the Time, Parker's Mood | blank titles, chords split into letters | right titles, whole chords |

Against the Guitar Pro originals the engine is 100 % (Pretzel Logic), 98.8 % (Ain't Got Nothin') and 94.6 % (Revelation).
**Do:** in `importUGProPDF` (importPipeline.js) try `pdfPageVectors` + `pdfChordPages` first and keep today's reader as the fallback; re-vendor the
engine at the same time (Tab Translator Pro has had 33 engine commits since 2026-12-13, incl. Finale jazz-font PDFs). These 16 files are the test.

### 2. Pro cuts busy rows off on a phone
Peg at 390 px: 9 of 30 rows run past the right edge and the last chord can't be read. 820 px, 1366 px and print are fine.
**Do:** smaller type for that row, or fewer bars in it. (Also the old "uneven rows" item in Pro's `docs/MERGE-PROGRESS.md`.)

### 3. Tab Translator Pro's browser checks are out of date
Persistence, library-delete, practice, quickwins, lyrics, open, sheet and instruments fail on `main` because the screen changed ("Key: auto" is gone,
edited chords show ✎, two buttons now share a name). With the wording updated in a scratch copy the features behave; no app bug was found behind them.
**Do:** update the checks, so a real break shows up again.

## Then
4. **Small:** short chord names in Tab Translator Pro are 14 to 43 px wide to tap (44 is the family rule); Pro's status line stays on "Reading tab
   geometry…" after a tab PDF has loaded; Pro can't edit chords inside `{hybrid}` blocks from the chord sheet.
5. **A real iPhone + iPad pass.** Every repo lists this as pending. In order: print / save as PDF from Pro's Share; Play with the silent switch on;
   Tuner and Play-Along permission prompts; a stem split and Find bar 1 in Tab Translator Pro (memory); Files picker; this site's front page.
6. **Design list leftovers** (`DESIGN-FIX-LIST-2026-12-29.md`): one "chart received" message, one look for empty / progress / error states, one
   "(experimental)" badge.
7. **Tidy old plans:** Pro's `OPP_ROADMAP.md`, `PROJECT_STATUS_AUDIT_2026-03-30.md` and Band Maverick Pro's `HANDOFF.md` still list work that is done or retired.

## For the owner to decide
- **New visitors get the owner's 122 songs** as their starting library. A small sample library, now that the site is public?
- Arrangement notes: private (imported on each device), or in the built-in list that every visitor gets?
- Chart-text hints or preview beside Pro's editor. One Library across the apps, or separate as now?
