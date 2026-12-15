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

## Open GitHub issues, with details

**#16 Description text box not resizing (bug).** The step description at the bottom breaks oddly on longer descriptions. It should fit the text without scrolling. Not fixed: no commits since the issue was opened. Needs a reproduction with a long description first.

**#33 Combine blue color values into one blue (feature, settings).**
- Add a "Simplify colors" option in the More settings menu.
- With it on, the picker shows one Blue in place of Blue, Light Blue (Azure) and Teal (Turquoise). The robot still sees all three: any of them triggers the "blue" step.
- Other merges to offer under the same option: pink + red, and orange + yellow.
- Touches the color picker, the middle panel label, and the Play/Test code (the wait becomes "any of these colors").

**#36 Separate speed subtask (motor dashboard).** Simplify the motor step:
- Replace Action → Speed with Action → Clockwise, Counterclockwise or Stop.
- Clockwise and Counterclockwise: then pick the speed (instead of speed and direction together).
- Stop: pick which motors it affects.

**#39 Add undo (feature).**
- Full undo, maybe redo, of program changes.
- Suggested limit: the last 5 changes. The number of levels barely affects speed or memory (each level is a small copy of the steps), so a larger limit such as 20 is also fine.

**#34 Add Action/Sense icons (design).** Add icons to the ACTION and SENSE mode buttons at the top of the right panel.

**#35 Design updates for alignment with the paper tool (design).** Same work as the paperlike redesign (`.design/DESIGN_PROMPT.md` on the `paperlike` branch). Track it there.

**#37 Add hub light controls (feature).** A new action step that sets the color of the hub's center button light.

**#38 Add motor position control (feature).**
- Start with "go to angle".
- Open question: how the motor's position is set up at the start. If a robot starts at 0 and a step moves it to 90, a student may expect running it again to do the same thing: back to 0, then to 90 again. Options to weigh:
  - Use the motor's absolute position (its marked zero). Every run goes to the same physical angle, but zero is the motor's mark, not where the student placed it.
  - Reset the position to 0 at the start of each run. Zero is wherever the motor is when Play is pressed, so a second run from 90 doesn't move.
  - Have the program return the motor to its starting angle at the end of a run.
