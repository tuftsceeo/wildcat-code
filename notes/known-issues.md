# Known issues

Problems noted in the app, each with the date it was noted. Feature requests
and planned additions are in `feature-requests.md`.

| Noted | Issue | Details |
|---|---|---|
| 2025-03-12 | Step description box breaks on long descriptions (GitHub #16) | The description text at the bottom lays out oddly when it is long. It should fit the text without scrolling. Needs a reproduction. |
| 2026-12-14 | Help dialog shows placeholder text | Needs real help content. |
| 2026-12-14 | A color step with no color picked defaults to red | Play generates a wait for red if no color was chosen. |
| 2026-12-14 | Missions: a navigation is logged before the "Save edits?" prompt | A move the student cancels is still logged. Missions only. |
| 2026-12-14 | Rocket (mission) button shows while missions are turned off | Should be hidden while `ENABLE_MISSION_MODE` is false. |
| 2026-12-14 | Hardcoded colors left in components | `ColorSensorInstructionBlock.jsx` (hex values in `COLOR_MAP`, and a second copy of the color list) and `RunMenu.module.css:434` (`color: white`). They skip the theme and high-contrast colors (see `AGENTS.md`). |
| 2026-12-14 | Starter test is broken | `src/tests/App.test.js` is the Create React App placeholder: wrong import path, and it looks for "learn react". |
| 2026-12-14 | 66 dependency vulnerabilities | All inside `react-scripts` (Create React App, no longer maintained). None are in the code students load. |
