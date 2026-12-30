# Design fix list, checked off (2026-12-29)

Every item from the owner's *Band Maverick Pro: Suite Design Unification, First Pass*, in its own numbering.

- [x] done
- [ ] ◐ partly done, or done differently (the note says how)
- [ ] not done

Checked in a desktop browser at phone, tablet and laptop widths. **Not checked on a real phone or iPad**: microphone, sound and printing.

## 1. One system, two surfaces
- [x] **One brand orange**: `#ff6f1a` everywhere. On cream, orange text is a darker shade of it (`#ad4000`) so it can be read.
- [x] **One headline voice**: the poster type for app names and landing headlines, the system font for everything else.
- [ ] ◐ **Corner radius**: cards 16, controls 12, pills for chips. Set on the main parts; some small elements keep their old corners.
- [x] **One line-icon set**, one stroke weight.
- [ ] ◐ **Shared components**: app name, PRO badge and bottom bar are one shared file. Cards, buttons and sheets follow the same rules but are still built separately in each app.
- [x] **Stage (dark) and Paper (cream) kept**; charts still print black on white.
- [x] **1.3 Colour jobs written down**: orange = action or selected, cyan = links and information, green = on or done, amber = unsure, red = error. (The list suggested cyan for "selected"; orange is used because it works on both surfaces.)
- [x] **Rules in one document**: `docs/FAMILY-DESIGN.md`, the same file in all three chart apps.

## 2. Landing page
- [x] **2.1 Real screenshots in the hero**: Tab Translator Pro's Open screen and Chord Sheet Maker Pro's chart.
- [x] **2.1 On-device line** on the page.
- [x] **2.1 Tools grouped** as Learn it, Chart it, Book it, Play it.
- [x] **2.1 Who it's for**: "For band leaders and music directors."
- [x] **2.2 Five role cards** with icons; tools divided on the sheet of paper; grid on desktop, one column on a phone.
- [x] **2.3 Marker script** used on purpose: set list, picture captions, app notes.
- [ ] ◐ **2.3 Shapes**: panel, cards and frames share the radius. The buttons were square-cornered, not pills as the list says; they now have the 12 px corner.
- [ ] **2.3 White headline test**: optional in the list, not tried. Headlines stay orange.
- [x] **2.4.1 Logo flash**: the logo is now part of the page itself (2026-12-30). Preloading it, the first fix, was not enough on a phone connection.
- [x] **2.4.2 Links unified**, and "Three more apps" is now three cards with pictures.
- [x] **2.4.3 Footer** with logo, story, links and the disclaimer.
- [x] **2.4.4 Navigation**: Features, Apps and Start Free at the top at every width; on a phone the bar stays there while scrolling (2026-12-30).
- [x] **2.5 Desktop checked**: no sideways scrolling at 320, 390, 820 or 1366 px.

## 3. Across the apps
- [x] **3.1 Bottom bar**: same look, height, icons and selected state in all three apps.
- [ ] **3.1 Library**: still separate in each app. The list asked to note it, not hide it; joining them is integration work.
- [x] **3.2 Hand-off rows** worded and marked the same way; Pro's Tools has its own group, "In the other apps".
- [ ] ◐ **3.2 "Chart received" message**: Chord Sheet Maker and Pro already named the sender, and still do. The messages weren't restyled into one component.
- [x] **3.3 One name**: Tab Translator Pro ("Tab Decoder" is gone from the screen). Chord Sheet Maker shows its own name; Pro has a PRO badge.
- [x] **3.3 About with the app family** in all three apps.
- [ ] ◐ **3.4 Shared moments**: colours, icons and type match. Empty states, progress and errors are not yet one shared design.

## 4. App by app
**4.1 Tab Translator Pro**
- [x] Emoji replaced by line icons.
- [x] Accent colours follow 1.3.
- [x] Engine text folded inside About, and technical words taken out of the main screens.
- [x] Open: four main cards, Manual and Lyrics under "More ways in".
- [ ] ◐ "(experimental)" labels kept, not yet one shared badge.

**4.2 Chord Sheet Maker**
- [x] "How it works" split into Opens, Listens, Sends.
- [x] Scan server tool under Advanced, folded, its requirement shown first, and one Run button.
- [x] Write keypad: shared selected colour; bar numbers no longer red. The "Bar 1 · beat 1" line is unchanged.

**4.3 Chord Sheet Maker Pro**
- [x] Tools: other-app rows in their own group.
- [ ] ◐ Tools nearer the surface: Play-Along and Brass Section join Perform Lyrics on Perform. Real Book layout stays in Tools.
- [x] Chart settings in six groups, option names shortened so they aren't cut off.
- [x] Chart view protected: only colours and shared parts changed.
- [ ] Chart-text hints or preview beside the editor: the list says "scope with Chris", so it waits for a decision.
- [ ] ◐ "Ready." status dot: kept in Pro as the pattern, not added to the other two.

**4.4 Copy**
- [x] Formats and engine details moved one level deeper; the plain voice kept.

## 5. Keep list
- [x] Logo, landing colours, bands, sheet of paper, button order, cream charts, dark stage look and chart drawing are all kept.

## Order of work, step 6
- [x] Everything photographed again at phone and desktop widths and compared with the acceptance checks.

## After the list
- [x] **The main app (`/app/`) is orange** (2026-12-30), on the same dark surface as Tab Translator Pro.
- [x] **Chord Sheet Maker Pro's tab view** can be read on the dark theme, and its string lines are darker on the light one (2026-12-30).
- [x] **Song detail buttons** above Pro's chart have their text in the middle (2026-12-30).
- [x] **The press kit page and the PDFs** that Band Maverick Pro makes stay blue (owner's decision, 2026-12-30). Do not recolour them.

- [x] **Front page pictures can be read on a phone**: close-ups of the drop zone, the tab and the chart, full width (2026-12-30).

## For the owner to decide
1. Chart-text preview in Pro (4.3).
2. One Library across the apps (3.1).
