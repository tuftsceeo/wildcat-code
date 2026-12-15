# Review: the paper-board design plan

Source: branch `origin/paperlike` at `4d79685`, files in `.design/`:
`DESIGN_PROMPT.md` (the plan), `DESIGN_PROMPT_correction_buttons.md` (Go/Stop fix), two reference
boards (`Paper Based EXv2.svg`, `Paper with additions EXv2.svg`) and the icon SVGs. That branch
holds design files only; it forks from `d108329`, an early commit, and shares no app code with the
current branches.

Reviewed against the app as of `features-display-options` (`29f2a8f`): steps from branches 1–3
plus the display options.

Rendered reference boards (from the SVGs, unchanged):

| `paper` level | `paper-color` level |
|---|---|
| ![paper](board-paper.png) | ![paper-color](board-paper-color.png) |

## 1. What the plan asks for

A prompt for an interactive **mockup** that copies the physical velcro planning board one-to-one.
Fidelity to the paper board comes before polish, convention or UI taste.

- **Layout:** three columns (STEP, ACTION, SENSE) on a fixed 1280 × 1068 canvas, scaled to fit.
  Six numbered step slots, Go and Stop under them, hand-inked column dividers, a dark top bar with
  only Bluetooth and Settings.
- **Artwork:** every glyph supplied as SVG, used verbatim. No redrawing, recolouring or
  re-theming, and no scaling to fit. Glyph size carries meaning: the rabbit fills its card, the
  snail barely a third.
- **Step grammar:** each filled step is one wide card. The left half says *which thing*
  (direction, timer, sensor); the right half says *what value* (speed, number, colour, button).
- **Representation levels per icon class:** `photo`, `aac`, `paper`, `paper-color`, `app`. Only
  `paper` and `paper-color` have artwork; the others are labelled placeholder frames.
- **Teacher settings:** one row per class, with a live preview, the level control and a **hide
  toggle that removes the capability**. The tray group disappears, the column reflows, and any
  placed tiles of that class are cleared.
- **Interactions:** drag tiles from trays (infinite sources) into slots; drop a speed onto a
  motor to pair them; Go highlights each step for about a second.

## 2. What already lines up with the app

| Paper board | App today | Notes |
|---|---|---|
| Directions: clockwise, counterclockwise, stop | Clockwise, Counterclockwise, Stop steps (branch 2) | Same three. The app's Stop shows a stop icon on the bar, like the paper stop glyph. |
| Speeds: rabbit, turtle, snail | Speed bars use Rabbit, Turtle, Snail | Same metaphor. Paper sizes differ by speed; the app's icons are one size. |
| Wait: timer tile + a number | Wait step; dots by default | Paper shows a number ("4"), with "seconds" only on the `paper-color` board. Our Dots default is less text than the paper `paper` level. |
| Hide a class per student | Settings > Actions and Sense switches | Same goal. |
| Less text by default | Display options (all hidden by default) | The plan reserves room for a "show words" toggle; the display options already do this per step. |
| Step slot = which + what | Middle panel: picture + port letter + value | Closest match: a motor picture with "A" and "¼". |

## 3. Differences that need a decision

1. **What "?" means.** On paper, a **"?" in a black square is the colour sensor** (the
   `sensor-identity` glyph), and "no colour" is a drop with a red prohibition sign. In the app,
   **"?" means "sees nothing"**: the Unknown colour circle, the description dot, and "WAIT TO
   SEE NOTHING". A student moving between the board and the app would read "?" two ways.
   *Recommendation:* use the paper's prohibition drop for "nothing" in the app, and keep "?" for
   the sensor only if the board version is built.
2. **Colours.** Paper has 9: red, yellow, blue, purple, green, **pink**, black, white, no-colour.
   The app's Simplify colors default merges **pink into red** and orange into yellow, giving 8
   circles with no pink. *Recommendation:* make the default match the board (keep pink separate;
   merge only the blues and orange). That is a one-line change to the default in
   `CustomizationContext.js`, plus a checklist note.
3. **Hiding a class clears placed tiles.** The plan clears steps that use a hidden class. The app
   deliberately keeps saved steps (decided in `notes/feature-requests.md`), so turning an option
   off never breaks a student's program. *Recommendation:* keep the app's rule; a cleared step
   with no warning would confuse students more than a leftover one.
4. **Theming vs. verbatim artwork.** `AGENTS.md` requires theme variables so high contrast,
   the themes and dyslexia mode work. The plan forbids recolouring and uses fixed hex (`#4d4d4d`,
   `#fff`, `#f2f2f2`). *Recommendation:* treat the board as its own fixed "Paper" theme. Keep the
   glyphs verbatim, but let the card background and outline follow tokens in high contrast.
5. **Step count.** The paper board has 6 slots; the app allows 3–10 (Settings > Steps).
   *Recommendation:* keep the setting; the board view draws as many slots as the step count,
   defaulting to 6 for paper users.
6. **Steps with no paper artwork.** Position (#38) and Hub light (#37) have no paper glyphs. They
   would need new artwork, or they stay app-only (hidden at `paper` levels).
7. **Button.** The paper button tiles show a laptop-like "press" and "not pressed (×)". The app
   uses a slider and a force-sensor picture. If the board view is built, use the paper glyphs
   there; the current app can stay as it is.
8. **Mockup vs. product.** The prompt describes a mockup (Go only highlights steps). A real board
   view needs to read and write `slotData` and use the existing code generator, so both views run
   the same programs.
9. **Font.** Kode Mono loads from Google Fonts. Classroom networks may block it; bundle the font
   with the app.
10. **Fixed canvas.** Uniform scaling of 1280 × 1068 is simple and matches "match the board",
    but at 1024 × 768 the board is about 70% size and tiles get small. Check on the classroom
    devices.

## 4. Suggested path

1. **Small, now (current UI):** decisions 1 and 2, the "?" meaning and the colour defaults. They
   make today's app agree with the board students already use, with little code.
2. **Next:** a **Board view** as a setting (Settings > Theme or a new "Layout" choice) that draws
   the paper layout from the same `slotData`. It reuses the Actions/Sense switches as the hide
   toggles, and the display options as the "show words" toggle the plan reserves.
3. **Later:** the per-class representation levels. They need artwork (`photo`, `aac`) that
   doesn't exist yet.

## 5. Open questions for the teacher

- Should "nothing" become the paper's prohibition drop everywhere in the app?
- Should pink stay its own colour by default, to match the board?
- Board view as a separate layout setting, or a redesign of the main screen?
- Are Position and Hub light needed on the board, or app-only?
