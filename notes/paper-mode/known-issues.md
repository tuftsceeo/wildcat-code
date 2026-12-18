# Paper mode: known issues to address

Branch: `paper_mode`, as of commit 6baa19c (2026-12-17).
Test status: 28 suites, 226 tests passing. ESLint: 0 errors, 2 warnings.

Each issue has a **suggested owner**:
- **Dev:** a code fix.
- **User:** a decision or hardware check for you, the mediator.
- **Design:** a question for the design agent.

## 1. Bugs and defects

| # | Issue | Where | Impact | Owner |
|---|---|---|---|---|
| 1.1 | **High-contrast colours may not apply.** `body.high-contrast` sets `--color-text: var(--color-text)` and `--color-background: var(--color-background)`. A custom property that refers to itself is invalid, so these colours can fall back to their initial values instead of the theme's values. This affects the whole app, not only paper mode. | `wildcatweb/src/themes/tokens.css:1256-1257` | Text and background can lose their theme colours in high contrast. Paper mode works around it in its own block. | Dev. Check whether another branch already fixes this before writing a new fix. |
| 1.2 | **Steps beyond a lowered step count are hidden, not deleted.** They are deleted on the next board edit, and come back if the count is raised before then. | `paper/model.js` (`fitSteps`), `paper/PaperApp.jsx` | It may surprise a student or teacher that a removed step comes back. | User: decide between deleting at once and the current behaviour. |
| 1.3 | **Level buttons wrap in the Cards settings tab.** The level buttons go onto two lines at normal widths. | `paper/settings/PaperCardSettings.jsx` | Cosmetic. | Dev |
| 1.4 | **The pick-up animation (6b) starts from a fixed offset**, not from where the card actually is. | `paper/drag/DragLayer` / motion CSS | A slight jump when a drag starts. | Dev |

## 2. Hardware and backend checks

| # | Issue | Where | Owner |
|---|---|---|---|
| 2.1 | **Mirrored motor signs removed (2026-12-18, Jenn).** `SIDE_SIGN` flipped ports A, C and E, so a clockwise card turned those motors counterclockwise. It is gone: every motor turns the same way for a card (forward = positive speed = clockwise, backward = negative). A drive base with facing motors will now spin rather than drive straight. | `paper/run/paperToSlots.js` | Done |
| 2.2 | **Large and Small motors are not handled by the code generator.** Only the motor types the generator already supports are driven. Check whether a SPIKE Large or Small motor on a port gets a command. | `paper/run/paperToSlots.js` (`motorPorts`), `codeGenerator.js` | Dev, after the user confirms which motors students use |

## 3. Not yet verified in a live browser

These are built and pass unit tests, but nobody has watched them live or clicked through them.

| # | Item | How to check |
|---|---|---|
| 3.1 | **Removing steps from the Steps tab while in paper mode.** The warning about steps that hold cards should appear. Testable now that the Steps tab no longer crashes (see Fixed). | Open the gear, go to Steps, lower the count while steps 4–6 hold cards. |
| 3.2 | **"Breathing" on a refused Go.** Pressing Go with an incomplete step should make that step breathe. | Place a sensor step without a value, then press Go. |
| 3.3 | **Animation when the Component icons toggle changes (6c).** | Switch Component icons on and off with sensor steps placed. |
| 3.4 | **Pixel distances against the design**, e.g. the check mark at 22×22 and x=2, and the stepper value size. The screenshots were only checked by eye. | Measure the screenshots against the handoff numbers. |
| 3.5 | **Trays following the scroll on a real touch device (iPad).** This was checked in desktop Chromium only, including a drag from a followed tray into step 9. | Scroll a 10-step board by touch and drag a card. |
| 3.6 | **Accessibility modes in paper mode** (high contrast, large text, dyslexia font) with the new taller board and the trays following the scroll. | Turn each one on and take screenshots at 3 and 10 steps. |

## 4. Code quality

| # | Issue | Where |
|---|---|---|
| 4.1 | ESLint: the `useCallback` dependency list is missing `fadeOut` and `refuse`. It works today but could use stale functions later. | `paper/drag/usePointerDrag.js:193` |
| 4.2 | ESLint: a function declared in a loop refers to `mockBoard` (test only). | `paper/undo/PaperUndo.test.js:60` |
| 4.3 | Two older tests read slot positions with `slotRects()[i]` (six-step default). They pass, but new code should use `slotRect(i)`. | `paper/board/layout.test.js:14,25` |

## 5. Open product decisions (for later)

- **Settings switch:** paper mode opens with the `?paper` URL flag. The goal is a "Paper layout" option in the existing Settings. (User)
- **Branch dependency:** `paper_mode` is based on `features-council-picks`, which must merge first. (User)
- **Simplify colors:** it is pinned to `{blues: true, pinkRed: false, orangeYellow: true}`. The setting exists in paper settings if a toggle is wanted. (User)

## Fixed in this round (for reference)

- **b8b363d:**
  - **Step count:** paper mode follows the app's step-count setting, and the board grows for 7–10 steps.
  - **Undo default:** undo is on by default for the whole app.
- **483dd62:**
  - **Go/Stop:** they sit just below the last step at any step count.
  - **Trays:** they follow the page scroll on taller boards. The whole page scrolls, not only the step list.
- **6baa19c:** with fewer than 6 steps, Go/Stop move 24 board units left so Stop no longer touches the curved divider.

- **Steps tab crash (2026-12-17):** opening Settings > Steps in paper mode crashed the page ("Cannot destructure property 'isMissionMode'"). Paper mode has no `MissionProvider`, so `useMission()` returned undefined. `StepsSettings.jsx` now treats a missing context as not in a mission. Checked in the browser with `?paper&simulate`: all nine tabs open, raising the count to 4 adds a row, and a run works.
- **Apply Changes label (2026-12-17):** the disabled button had grey text on a grey fill, in every theme. It now uses `--button-contained-disabled-text`.

Screenshots: `notes/paper-mode/screenshots/s5-stepcount/` and `notes/paper-mode/screenshots/s6-follow/`.
