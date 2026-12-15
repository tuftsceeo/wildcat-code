# Known issues and planned work

Separate from the README on purpose. Updated 2026-12-14.

## Known issues from classroom and robot-free testing

| Issue | Notes |
|---|---|
| Help dialog shows placeholder text | Known; needs real help content. |
| A color step with no color picked defaults to red | Should probably ask for a color first (the Next arrow already waits for a pick). |
| Missions: the NAVIGATION event fires before the "Save edits?" prompt | A cancelled move is still logged as a navigation. Missions only. |
| Rocket (mission) button shows while missions are turned off | Hide it while `ENABLE_MISSION_MODE` is false. |
| Hardcoded colors left in components | `ColorSensorInstructionBlock.jsx` (hex values in `COLOR_MAP`, and a second copy of the color list) and `RunMenu.module.css:434` (`color: white`). Should use theme variables (see `AGENTS.md`). |
| Starter test is broken | `src/tests/App.test.js` is the Create React App placeholder: wrong import path, looks for "learn react". Replace or remove. |
| 66 dependency vulnerabilities remain | All inside `react-scripts` (Create React App, no longer maintained). Fix by moving to Vite. None are in the code students load. |
| Robot-side checks not repeated since the fixes | The fixes were checked with the simulated hub only. Re-check on a SPIKE hub (rows marked **robot** in `test-checklist.md`). |

Intended behavior (not issues): motor speed bars overlapping the motor picture; missions setting their own step count and replacing sandbox code; a motor step finishing at once (no duration) so the highlight may skip it.

## Guiding rule: new variations are settings

The simplest behavior is the default. Today's behavior is kept as a setting,
and each new variation is a setting a teacher can turn on, not a replacement. Settings live in the Settings
tabs (`CustomizationPage.jsx`: Theme, Reading, Voice, Steps, Language, More, and
placeholders for Help, Profiles and Groups).

**Actions settings (new tab, possibly hidden).** Toggles for which action options students see:
- Speed (the current motor step: speed and direction together)
- Clockwise
- Counterclockwise
- Stop
- Motor position (go to angle, #38)
- Hub lights (center button light, #37)

Rules:
- At least one action option must stay on.
- Clockwise or Counterclockwise needs Stop: turning one on turns Stop on, and Stop can't be turned off while either is on.

Proposed default (simplest): Motor position. Most students find "go to this angle"
the easiest to understand, if it is implemented well, which depends on the
starting-position question under #38. Until position is built and tested,
Clockwise + Stop is the fallback default.

Example sets: all options; Speed only (today's behavior); Clockwise + Stop; Clockwise + Counterclockwise + Stop; any of these with Hub lights.

**Undo setting (#39):** Off, Undo, or Undo + redo. Proposed default (simplest): Off.

**Steps tab: stop behavior options.**
- At the end of each run, the motors: stay where they are (default; simplest and today's behavior), return to their starting angle, or return to 0.
- Possible later: a Stop-step dashboard, turned on in settings, with "repeat all X times" and "repeat until (sense)".

**No setting needed:** Action/Sense icons on the mode buttons (#34). Just add them.

Defaults that differ from today (classroom programs and teachers will see a change):
- Actions: Motor position (fallback: Clockwise + Stop) instead of Speed.
- Simplify colors: on.

Open questions:
- How is the Actions tab hidden (teacher-only, a key combination, a URL option)?
- When an option is turned off, what happens to saved programs that already use it (keep and show it, or flag the step)?
- Should these settings be saved with the program, or only in the browser like the other settings?

## Open GitHub issues, with details

**#16 Description text box not resizing (bug).** The step description at the bottom breaks oddly on longer descriptions. It should fit the text without scrolling. Not fixed: no commits since the issue was opened. Needs a reproduction with a long description first.

**#33 Combine blue color values into one blue (feature, settings).**
- A setting: "Simplify colors" in the More settings tab. Proposed default (simplest): on. Turning it off gives today's full picker.
- With it on, the picker shows one Blue in place of Blue, Light Blue (Azure) and Teal (Turquoise). The robot still sees all three: any of them triggers the "blue" step.
- Other merges to offer under the same option: pink + red, and orange + yellow.
- Touches the color picker, the middle panel label, and the Play/Test code (the wait becomes "any of these colors").

**#36 Separate speed subtask (motor dashboard).** A new option alongside today's motor step (see Actions settings above), not a replacement:
- With these options on, the motor action offers Clockwise, Counterclockwise or Stop (alongside or instead of Speed, per the settings).
- Clockwise and Counterclockwise: then pick the speed (instead of speed and direction together).
- Stop: pick which motors it affects.

**#39 Add undo (feature).**
- A setting: Off, Undo, or Undo + redo (see above).
- Suggested limit: the last 5 changes. The number of levels barely affects speed or memory (each level is a small copy of the steps), so a larger limit such as 20 is also fine.

**#34 Add Action/Sense icons (design).** Add icons to the ACTION and SENSE mode buttons at the top of the right panel. No setting; just add them.

**#35 Design updates for alignment with the paper tool (design).** Same work as the paperlike redesign (`.design/DESIGN_PROMPT.md` on the `paperlike` branch). Track it there.

**#37 Add hub light controls (feature).** A new action step that sets the color of the hub's center button light.

**#38 Add motor position control (feature).**
- Planned as the default action (simplest for most students), so it needs to work well.
- Start with "go to angle".
- Open question: how the motor's position is set up at the start. If a robot starts at 0 and a step moves it to 90, a student may expect running it again to do the same thing: back to 0, then to 90 again. Options to weigh:
  - Use the motor's absolute position (its marked zero). Every run goes to the same physical angle, but zero is the motor's mark, not where the student placed it.
  - Reset the position to 0 at the start of each run. Zero is wherever the motor is when Play is pressed, so a second run from 90 doesn't move.
  - Have the program return the motor to its starting angle at the end of a run.
