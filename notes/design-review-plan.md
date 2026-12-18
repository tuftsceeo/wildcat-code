# Plan: design review feedback round (sight words, reading presets, delays, settings layout, micro-animations)

## Context
**Who the app serves:** students build and run the programs; teachers set it up in Settings; paras (paraprofessionals) help students as they work. Notes about teachers' or paras' needs come from the design lead, describing those users.

The design lead (a robotics and educational technology design expert) reviewed `features-council-picks` and gave 11 items of feedback, recorded in `notes/feedback-2026-12-15.md`. The reading-level table is in `notes/reading-presets-plan.md`. Problems found:
- Critical sight words can be hidden.
- Button choices are cut off.
- Position uses "keep turning" arrows.
- The Code Track keeps a stale CHOOSE prompt.
- Word settings are spread over several tabs instead of following the reading level.
- Delays are on the wrong tab and can't be deleted.
- Settings pages waste width.
- The "more below" fade never hides.

The design lead also wants micro-animations that carry meaning.

**Outcome:** everything is fixed on the one testing branch, `features-council-picks`. Each group is committed and pushed once jest, the build and the simulator checks pass.

**Design lead decisions:**
- **No "hide" option on critical sight words:** PORT + letter, PRESSED / RELEASED, STOP.
- **Stop bars:**
  - STOP shows on every bar.
  - On (STOP pressed/enabled): real-world stop-sign red, white text.
  - Off: gray, disabled-looking colors.
  - Toggle or slider rather than a plain button.
- **"No icons" at Advanced and Complex:** applies to the description panel only (as now).
- **Beginner wait:** dots + number.
- **Auto-wait:**
  - It moves to the Actions tab.
  - Default length is a choice of 1, 2 or 3 seconds.
  - Each step's pause gets a small ✕ in the corner to delete it.
- **Motor reset:** an always-shown undo mark (curved Undo2 arrow) on changed motors in Clockwise, Counterclockwise and Position. The Position "Show ✕" setting goes away.
- **Scope:** all groups below.

## Setup
- **Branch:** carry the paused, uncommitted edits from `features-sight-words` onto `features-council-picks` (`git stash` → checkout → `stash pop`).
- **Delete:** the local-only `features-sight-words` branch.
- **Never commit:** `wildcatweb/yarn.lock`.

## Groups (in order; commit and push after each)

### A. "More below" fade fix
In `features/settings/components/CustomizationPage.jsx` and `features/settings/styles/CustomizationPage.module.css`:
- Replace the two effects with a callback ref on the scrolling `.settingsContent` div. This waits for the `Portal`.
- One `update()` check sets `showMoreHint = scrollHeight - scrollTop - clientHeight > 2`.
- Recheck on `scroll`, on a ResizeObserver on the content, and on an `activeTab` change.
- The overlay gets a base `opacity: 0`, and a `.moreBelow` class shows it.

### B. Sight words and Button fit
1. **Remove the hide options.** In `features/settings/utils/displayOptions.js`, drop `button.words`, `stop.words` and `position.leaveOut` from SCHEMA and defaults. Old saved values are dropped by `normalizeDisplayOptions`. The paused work already removed the first two.
2. **Clean up the paused edits:**
   - remove the unused imports in `ButtonDash.jsx` and `ButtonInstructionBlock.jsx`;
   - remove the Stop and Button rows from `StepDisplayOptions.jsx`.
3. **Button fit** (`dashboards/button/styles/ButtonDash.module.css`):
   - `.visualsContainer` becomes a column, with the live-state box under the choices.
   - `.choiceGroup` gets `flex-wrap: wrap` and `min-width: 0`.
   - The pictures go from 100 px to 80 px.
   - Choices stack if there isn't room for both side by side.
   - PRESSED and RELEASED always show.
4. **Stop bar as a toggle** (`dashboards/motor/components/MotorStopDash.jsx`, `styles/DirectionDash.module.css`):
   - `role="switch"` with `aria-checked` and `aria-label="Stop motor A"`.
   - The word STOP is always shown.
   - **On:** stop-sign red (`--color-stop-sign`, `--color-on-stop-sign`).
   - **Off:** gray "off" tokens, with a switch knob at the left edge that slides right when on.
   - Use gray tokens that keep text at least 4.5:1 in every theme. Today's `--color-gray-medium` fails, so pick from tokens.css (for example `--color-gray-bold` text on `--color-gray-subtle`) and check contrast in Retro, Modern and Pastel.
   - The Code Track Stop block keeps its STOP word.

### C. Position symbol and motor reset mark
1. **`ClockHandIcon`** (new, paused work): `dashboards/motor/components/ClockHandIcon.jsx`. Already used in:
   - `PositionAngle.jsx`;
   - the POSITION step button in `CommandPanel.jsx` and `RunMenu.jsx`;
   - `common/utils/iconMappings.js`.

   Check the description panel's icon size.
2. **Reset mark:** a new shared `MotorResetButton` exported from `DirectionDash.jsx`, next to `MotorRowHeader`.
   - lucide `Undo2`, shown only when that motor has a config in this step.
   - Click → `setPortConfig(port, null)` (from `useMotorPorts`).
   - `aria-label="Reset Motor A: leave it out of this step"`.
   - Used in the Clockwise and Counterclockwise rows (`DirectionDash`) and in `PositionDash.jsx`, where it replaces the `display.leaveOut` ✕.
3. **Remove the "Show ✕ to leave a motor out" row** from `StepDisplayOptions.jsx`.
4. **Clockwise and Counterclockwise speed bars** (design lead request), in `DirectionDash.jsx` and `styles/DirectionDash.module.css`:
   - **Same order for both:** slow → medium → fast, left to right. Drop the reversed `levels` for Counterclockwise (line 85: `[...DIRECTION_LEVELS].reverse()`).
   - **Icons always face right:** drop the `.flipped` class on Counterclockwise icons. The direction is shown by the step itself and the motor face's animation, not by the bars.
   - **Bar height shows speed:**
     - slow keeps today's height;
     - medium is taller;
     - fast is tallest;
     - all aligned to the bottom (`align-items: flex-end` on `.bars`).
   - **Sizing:** heights use tokens, for example `calc(var(--spacing-...) * n)`. The `.bars` container (today `height: 60px`) grows to fit the fast bar.
   - **Check:** the row still fits at 768 portrait and 1024 wide.
   - **Check:** the Speed step's slider bars are unchanged.
   - **Screen readers:** labels are unchanged ("Motor A slow counterclockwise").

### D. Code Track: one step at a time, current state only
1. **`common/utils/stepTypeChannel.js`:** the state gains `subtype` and `subtypeName`.
2. **`CommandPanel.jsx`:** publishes `{type, subtype, subtypeName, available}` from `selectedType`, `selectedSubtype` and `CONTROL_TYPES[...].name`.
3. **`features/codeTrack/components/EmptyStep.jsx` renders by state:**
   - **No type:** CHOOSE, the ACTION / SENSE mirror buttons and the arrow (as now).
   - **Type chosen, no subtype:** only the chosen type's icon and word (ACTION or SENSE), drawn as a state, not a button. No CHOOSE and no arrow.
   - **Subtype chosen (not saved yet):** the type, then the subtype icon and word (for example SENSE › BUTTON).
   - A saved step still shows its block (unchanged).
4. **Subtype icon:** an icon map in EmptyStep keyed by subtype. It reuses the same lucide icons and `ClockHandIcon`, so no JSX passes through the channel.
5. **Tests:** update `stepTypeChannel.test.js`.

### E. Reading presets (plan in `notes/reading-presets-plan.md`)
1. **New `features/settings/utils/readingPresets.js`:**
   - `READING_PRESETS[level]` sets: `time.display`, `position.angle`, `position.statusText`, `lights.labels`, `color.names`, `labels.captions`, `labels.portNames`.
   - **Icon:** dots, hidden, off, off, off, off, port.
   - **Beginner:** dots, hidden, on, on, on, on, port.
   - **Intermediate:** words, fraction, on, on, on, on, port.
   - **Advanced:** words, fraction, on, on, on, on, full.
   - **Complex:** words, degrees, on, on, on, on, full.
   - `applyReadingPreset(options, level)` returns the options with that level's preset applied.
   - `presetDifferences(options, level)` lists the settings that differ from it.
   - Tests in `readingPresets.test.js`.
2. **Defaults:** `DEFAULT_DISPLAY_OPTIONS` equals the Intermediate preset (the default level), with `time.max` 10 and `position.steps` quarter.
3. **`ReadingLevelSettings.jsx`:**
   - **Tapping a level:** if `presetDifferences(displayOptions, currentLevel)` is not empty, show an inline warning bar ("Beginner will replace 3 custom choices." Change / Cancel). Otherwise apply right away.
   - **Apply** = `setReadingLevel(level)` + `setDisplayOptions(applyReadingPreset(...))`.
   - **Below the level cards:** a "Words on the steps" card grid with every preset setting, using the existing Segmented / switch controls from `StepDisplayOptions.jsx` (export them).
   - **Heading:** shows "Beginner (custom)" when any setting differs.
4. **Move the word settings to the Reading tab:**
   - Port names and captions leave `AccessibilitySettings.jsx` (More → Labels).
   - The word rows leave `STEP_DISPLAY_CONTROLS`, so Actions and Sense keep only `time.max` and `position.steps`.
5. **Read aloud** stays automatic (on at Icon), as now.

### F. Delays
1. **Move the "Wait after each action" switch** from `SenseSettings.jsx` to `ActionSettings.jsx`.
2. **New context setting `autoWaitDefault`** (1, 2 or 3), saved like `autoWait` in `context/CustomizationContext.js`. Shown as a segmented choice under the switch.
3. **`code-generation/codeGenerator.js`:**
   - `autoWaitSeconds(slot, defaultSeconds)`: `slot.autoWaitSeconds` when it is an integer ≥ 0, else the default.
   - 0 means no pause: Play skips `autoWaitLines`, and Test uses 0.
   - `needsAutoWait` is unchanged; callers check seconds > 0.
   - `generatePythonCode` options get `autoWaitDefault`.
4. **`features/runMenu/components/AutoWaitSubStep.jsx`:**
   - A small ✕ in the corner (`aria-label="Delete the pause after step N"`) sets 0.
   - A deleted pause shows a faint "+ WAIT" button that restores the default.
   - **−** stops at 1.
   - `RunMenu.jsx` passes the default and the 0 state.
   - Undo works through the existing `updateSlotData` event.
5. **Tests:** codeGenerator for 0, for the default 2, and for the explicit per-step value.

### G. Settings layout (teacher-facing)
- **Shared styles** in `features/settings/styles/*.module.css`:
  - content uses the full width;
  - a `.cardGrid` (`grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr))`);
  - body `--font-size-sm`, hints `--font-size-xs`;
  - one heading style.
- **Per tab:**
  - **Actions and Sense:** step cards in the grid (switch + that step's options).
  - **Steps:** two columns.
  - **Voice:** the voices in one row; Volume and Sounds side by side.
  - **More:** a grid, with switches instead of checkboxes and radios where they are on/off.
  - **Theme:** Accessibility and Reading Support side by side.
  - **Reading:** the new card grid.
- **Choice buttons with samples** ("Show the seconds as", "Show the angle", "Dial steps", "Longest wait"; the `Segmented` component in `StepDisplayOptions.jsx` and `.segment*` in `styles/ActionSettings.module.css`):
  - **Problem:** the design lead reports odd sizes and no white space. The sample sits inline at 1.5× the label size, with `--spacing-1` padding and gap, in one joined strip. So "3 seconds", "¼" and "90°" are bigger than their labels and crowd or wrap them.
  - **Fix:**
    - Each choice becomes its own tile: separate bordered buttons with a `--spacing-2` gap between them, not a joined strip.
    - The label goes on line 1 (`--font-size-sm`), and the sample on line 2 at one size (`--font-size-base`) for every choice.
    - Padding is `--spacing-2` by `--spacing-3`, and all tiles in a group are the same height.
    - Tiles use `white-space: nowrap` and a minimum width so text never wraps inside a tile.
    - The sample matches what students see: the dots use the same dot size as the Wait dashboard, and the fraction glyph is no larger than the other samples.
    - Choices without a sample (Hidden, Quarter turns, 10 seconds) keep the same tile height, with an empty second line.
  - **Check:** Retro, Modern, Pastel, dyslexia font and high contrast.
- **Before and after:** compare with screenshots of all 8 tabs at 1280×800 and 1024×768.

### H. Micro-animations
- **Rules:** play once per tap, last under 600 ms, never loop.
- **Off switches:** the existing Reduce Motion, and a new "Little animations" switch next to it (More → Animation Controls; context `littleAnimations`, default on).
- **Shared hook:** `common/hooks/usePlayOnce.js` returns `[key, play]`. Bumping the key restarts a CSS animation, and it does nothing when animations are off.
- **Keyframes:** in each dashboard's CSS module, wrapped in `@media (prefers-reduced-motion: no-preference)` plus the app's reduce-motion body class.
- **Per device:**
  - **Button:** the plunger dips (Pressed) or pops up with a bounce (Released); the arrow nudges.
  - **Wait (TimeDash and the auto-wait box):** dots fill in one by one on first view; + pops a dot in; − shrinks one away.
  - **Color sensor:** a rainbow `hue-rotate` sweep on the eye, settling on the chosen color; "?" dims and blinks once.
  - **Hub light and virtual hub picture:** a rainbow gradient sweep through the hub, then the chosen color glows on; Off fades.
  - **Speed:** the motor face spins at the chosen speed, then coasts to a stop.
  - **Clockwise and Counterclockwise:** a short spin in that direction.
  - **Position:** the face swings to the angle with a slight overshoot (the wiggle is kept).
  - **Stop:** none; it turns red instantly.
  - **Code Track:** the block snaps in on save.
- Colors come from tokens only; the rainbow uses `hue-rotate` on token colors (no hex).

### I. Border thickness fix and "Reset all settings" (added 2026-12-15)
1. **Thin borders are thicker than Medium (bug, all themes; seen on Antique):**
   - **Cause:** `ThemeSettings.jsx` saves Thin as `0.5`, but `themes/tokens.css` only has `body[data-border-thickness="2" | "4" | "6" | "8"]` rules. Thin matches no rule, so the screen-size defaults apply (`--border-width-standard` up to 6px at large screens), which is thicker than Medium's 2px rule.
   - **Fix:** give the four choices values that all have rules, in increasing order (for example Thin 2, Medium 4, Thick 6, Extra 8). Add rules for each in `tokens.css` that also set `--border-width-thin`.
   - **Migrate saved values:** in `CustomizationContext.js`, map an old saved `0.5` to Thin and keep the default at Medium. Also check that `parsed.borderThickness || 4` still handles a stored value.
   - **Check:** each choice is thicker than the one before it, in Retro, Modern and Antique, at 1024 and 1280 wide, and with high contrast on.
2. **"Reset all settings" on the More tab:**
   - **Button:** "Reset all settings" at the bottom of More, with a confirm step (reuse the `UnsavedChangesModal` pattern): "This puts every setting back to the defaults. Reading level: Intermediate."
   - **Action:** call the existing `resetSettings()` in `CustomizationContext.js`. No UI uses it today.
   - **Complete the reset:** make sure it also covers the settings added in this plan: `autoWaitDefault`, `littleAnimations`, the reading preset (`displayOptions` equals the Intermediate preset, so no "(custom)" label) and the fixed border default. Reading level is `intermediate`.
   - **Keep:** saved programs (slot data) are not touched; only settings.
   - **Test:** a jest test that `resetSettings` returns every setting to its default, and a simulator check that the Reading tab shows Intermediate without "(custom)" afterwards.

## Verification (each group)
- **Jest:** all pass, plus the new tests (`readingPresets`, `stepTypeChannel`, `codeGenerator` pause 0 / default, `displayOptions`).
- **Build:** `npm run build` adds no new warnings (diff against the stash baseline).
- **Hardcoded colors:** grep the diff for hex, `white`, `black` and `rgba(`; none allowed.
- **Simulator** (`localhost:3000/?simulate`) with Playwright scripts in the scratchpad:
  - new checks per group;
  - rerun the regression scripts (verify-display, desc, step2, step3, step4, 721, r2, picks, p2), updating expectations for the decided changes.
- **Screenshots:**
  - Retro, Modern + high contrast, Pastel, dyslexia, reduce motion (no animation), 768 portrait and 1024 wide;
  - all 8 settings tabs before and after.
- **Checklist:** `notes/test-checklist.md` section 13 rows; screenshots in `notes/screenshots-display/`.
- **Design lead by hand:** robot runs, headphones, and the feel of the animations.
