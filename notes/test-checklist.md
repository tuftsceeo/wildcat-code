# ORBIT hands-on test checklist (current `main`, as deployed)

Goal: confirm what works in the current version before any changes. The live site
(orbit-code.web.app, and GitHub Pages once enabled; see `notes/hosting.md`) runs the same build as `main`, so results here apply to it.

Mark each row **P** (pass), **F** (fail) or **?** (odd or unsure), and add notes.
Items tagged *[finding #n]* check something from the code review.

## Robot-free run, 2026-12-14

Run in the Claude built-in browser at 1280×800 using the simulated hub
("Try without robot" on the Connect screen, or `?simulate` in the URL).
The simulated hub reports a medium motor on A, a large motor on B, a force sensor
on C and a color sensor on D. Sensor waits complete on their own after ~1.5 s, so
it checks the app side only: what the app shows, the code it generates, and how it
reacts to hub events. Where the color code mattered, the generated Python was read
from the browser console.

Results are in the tables below, marked *(sim)*. Rows marked **robot** still need
the hub. The robot side has worked in class, so those are low priority.

**Failures and issues found**

| Item | What happened | Severity |
|---|---|---|
| 4.5 / 4.6 | Play with a color step set to **Teal** or **Unknown** generates `color.RED`. Test generates the correct `TURQUOISE` / `UNKNOWN`. Cause: the picker sends `"teal"` and `"unknown"` (`ColorSensorDash.jsx:19,25`). The Play switch (`codeGenerator.js:230-269`) has cases for `"turquoise"` and `"gray"` instead, so both fall to `default: color = "RED"` (lines 266-268). The Test switch (lines 515-552) has `case "teal"`, and its default is `UNKNOWN`. | medium |
| 2.10 | Edit a step, then use the Previous/Next arrow under the middle picture: moves with no prompt and the edit is lost (changed 3 s → 5 s, came back as 3 s). | medium |
| 5.6 | Reduce motion: turned on, closed and reopened settings, it is off again and saved as off. | low |
| new | Modern theme + high contrast: empty steps in the Run Menu are nearly invisible and the "?" icon on an empty step doesn't show; step labels are low contrast. Likely hardcoded colors instead of the theme's CSS variables (e.g. `color: white` at `RunMenu.module.css:434`). | low |
| new | Color step set to Light Blue: the middle panel reads "WAIT FOR AZURE". It shows the internal value, not the picker label (`ColorSensorInstructionBlock.jsx:97`). `en.json` already has `"azure": "light blue"`. | low |
| new | Settings > Steps tab: the Apply Changes button under the +/− counter shows as an empty white box until the count is changed (its text isn't visible while disabled). | low |
| new | Settings toggle label "Dyslexia-Friendly Font" (`ThemeSettings.jsx:419`): rename to something like "OpenDyslexic font: designed to make reading easier". Whether it helps varies by person. | low |
| new | Theme buttons in Settings have no accessible name (screen readers read "button"). | low |

**Fixes applied 2026-12-14 (uncommitted, checked with the simulated hub; need a classroom check)**

- Teal/Unknown on Play: one shared color mapping in `codeGenerator.js` (`toSpikeColorConstant`) used by Play and Test.
- Middle panel shows the picker label ("WAIT FOR LIGHT BLUE").
- Previous/Next arrows now work like the NEXT button: a complete edit is saved automatically and the arrow moves on (`handleArrowNavigate` in `App.js`).
  - An edit that is not complete enough to save falls back to the "Save edits?" prompt, so nothing is lost silently.
  - Clicking a step out of order in the Run Menu still shows "Save edits?".
  - The Next arrow is enabled while a complete edit is unsaved (it saves on click).
  - Like the Run Menu, an arrow sets viewing or editing mode from the target step. While a program runs, the arrows show the "stop to navigate" prompt.
- Reduce motion now uses the shared setting and is saved.
- High contrast: the cause was not `tokens.css`. It was a style block that `App.js` injects in high contrast, which hardcoded every disabled color as white (`rgba(255,255,255,…)`). It now uses `rgba(var(--color-text-rgb), …)`. Empty steps, disabled Play/Test and the Apply Changes button are readable in Retro, Modern and Antique.
- "OpenDyslexic font" label; theme and reading-level buttons have names.
- "Try without robot" appears after the Connect dialog has been open for 30 s.

Still open from this round:
- Fixed: the disabled Next arrow's screen-reader label now says "End" only on the last step, otherwise "Next (finish this step first)".
- In a mission, the NAVIGATION event fires before the save prompt, so a cancelled move is still logged.

**Checked and intended (not issues)**

- Motor speed buttons partly under the motor picture: intended. The slower bars are shorter, with the animation overlapping them.
- Help dialog placeholder text: known issue.
- Missions set their own step count and overwrite sandbox code when switching modes: intended. Missions are a separate mode (set puzzles), not mixed with sandbox.
- 4.4 highlight may skip a motor step: expected. Motor steps have no duration by default, so they finish at once. A timed action step is a possible future option.

## Setup

- Open **Chrome** (or Edge) at http://localhost:3000. Web Bluetooth works on localhost.
- The dev server is running in the "ORBIT dev server" terminal tab. Stop it with Ctrl-C.
- Hub: SPIKE Prime on SPIKE 3.x firmware, charged. Ports used below: motor on A,
  second motor on B, force sensor (button) on C, color sensor on D. Adjust as needed.
- No robot: click "Try without robot" on the Connect screen.
- Optional: open Chrome DevTools > Console to see the app's log messages if something fails.

| Hub firmware | Motors / sensors used | Chrome version | Device (Mac / Chromebook) |
|---|---|---|---|
| | | | |

## 1. Connect

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 1.1 | Load the page | Connect Robot overlay after ~2 s | P (sim) | |
| 1.2 | Click Connect, pick the hub | Overlay closes; Bluetooth icon shows connected | P (sim) | Real pairing: robot |
| 1.3 | Plug or unplug a motor and sensor | Ports and devices update in the panels | robot | Simulated devices on A–D are detected and shown |
| 1.4 | Turn hub off while connected | Disconnect pop-up appears | robot | |
| 1.5 | Reconnect after 1.4 | Connects again without reloading the page | robot | Disconnect and reconnect of the simulated hub works |

## 2. Build steps (one of each type)

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 2.1 | Motor step: port A, set speed/direction with the dial | Animal icon (snail/turtle/rabbit) matches speed; step shows configured | P (sim) | |
| 2.2 | Motor step with two motors (A and B) | Both configured in one step | P (sim) | Generated `motor.run(port.A, -1000)` and `motor.run(port.B, 330)` |
| 2.3 | Timer step: 3 s | Base-ten blocks show 3 | P (sim) | Defaults to 3 |
| 2.4 | Button (force sensor) step: wait for pressed | Step shows configured | P (sim) | Defaults to "pressed" |
| 2.5 | Color step: pick Red | Step shows configured | P (sim) | Live color readout updates |
| 2.6 | Next/Done after each step | Saves and moves on; description text updates | P (sim) | |
| 2.7 | Add Step, then drag a step to reorder | Order changes; Stop stays last | ? | Add Step works and Stop stays last. Dragging could not be automated (HTML5 drag-and-drop); check by hand |
| 2.8 | Edit Step on an existing step, change it, press Done | Change kept | P (sim) | |
| 2.9 | Edit a step, then click a different step in the left Run Menu | Unsaved-changes prompt appears | P (sim) | "Save edits?" with Save / Cancel / Skip; Cancel keeps the edit |
| 2.10 | Edit a step, then use the **Previous/Next arrows under the middle picture** *[finding #2]* | Code suggests: moves without a prompt and the edit is lost | Fixed (sim) | Was F. Arrows now auto-save complete edits, like NEXT; out-of-order Run Menu clicks still prompt |

## 3. Test single steps

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 3.1 | Test on the motor step | Motor runs briefly | robot | App side runs with no errors |
| 3.2 | Test on the timer step | Hub beeps once per second | robot | |
| 3.3 | Test on the button step | Waits until the sensor is pressed | robot | |
| 3.4 | Test on a color step set to **Teal**, then **Unknown** | Teal: waits for teal. Unknown: waits until no color is seen | P (code) | Generates `color.TURQUOISE` and `color.UNKNOWN` |

## 4. Play the whole program

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 4.1 | Play a motor, timer, button, color program | Runs in order; current step highlighted in the Run Menu and middle panel | P (sim) | Highlight followed steps 1→2→3→4 |
| 4.2 | Stop button during a run | Robot stops; highlight clears; app returns to previous mode | P (sim) | Robot side: robot |
| 4.3 | Program reaches the Stop step | Motors stop when the program ends | robot | Generated code has no explicit motor stop; relies on the hub stopping motors at program end |
| 4.4 | Two motor steps back to back, then a timer | Highlight shows each step *[finding #12: may skip one]* | expected | Motor steps have no duration, so a skipped highlight is expected |
| 4.5 | Play with a color step set to **Teal** *[finding #3]* | Code suggests: waits for **red** instead (bug) | Fixed (sim) | Was F. Now generates `color.TURQUOISE` |
| 4.6 | Play with a color step set to **Unknown** *[finding #3]* | Code suggests: waits for **red** instead (bug) | Fixed (code) | Was F. Now generates `color.UNKNOWN` |
| 4.7 | Play several times in a row | Each run uploads and starts cleanly | P (sim) | 3 runs, no console errors |

## 5. Settings (gear icon)

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 5.1 | Change the number of steps | Run Menu shows the new count; existing steps kept | P (sim) | Apply Changes text invisible while disabled |
| 5.2 | Reading level: try icon-only and text-only | Step descriptions change | P (sim) | Icon: "⏱ 4"; Complex: "The robot waits for 4 seconds." |
| 5.3 | Language: Spanish | Step descriptions in Spanish (buttons stay English, known) | P (sim) | "El robot espera 4 segundos." |
| 5.4 | Voice: pick a voice, use the speaker button | Description read aloud | ? | Needs listening; not checked |
| 5.5 | Theme, high contrast, dyslexia font | Applied right away | P (sim) | Theme and high contrast checked; dyslexia font (further down the Theme tab) not checked |
| 5.6 | Reduce motion on, close settings, reopen the Accessibility tab *[finding #4]* | Code suggests: switch is back off | Fixed (sim) | Was F. Now saved, and kept after reload |
| 5.7 | Reload the page | Settings kept | P (sim) | |

## 6. Other

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 6.1 | Reload the page after building a program | Program cleared (intended fresh start) | P (sim) | |
| 6.2 | Rocket (mission) button next to the Bluetooth icon *[finding #6]* | Visible; starting a mission locks Add Step and dragging | P (sim) | Add Step hidden in mission; mission sets its own step count (intended) |
| 6.3 | Help (?) button | Help dialog opens and closes | P (sim) | Placeholder text (known) |
| 6.4 | Chromebook screen size, if available | Layout fits without scrolling | ? | Not checked; at 1280×800 it fits |
| 6.5 | Leave connected for 10+ minutes, then Play | Still runs | robot | |

## 7. Settings-driven features: branch `features-settings-basics` (2026-12-15)

Simulated hub at 1280×800; *(sim)* results from an automated browser run. Generated
Python is also covered by unit tests (`codeGenerator.output.test.js`), which lock the
Play and Test output for every existing step type.

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 7.1 | ACTION and SENSE buttons (#34) | Lightning icon on ACTION, eye icon on SENSE, same color as the button text | P (sim) | Checked in Retro, Clean and high contrast |
| 7.2 | Settings > Actions tab | Six rows; Speed on by default and locked ("At least one action step must stay on") | P (sim) | The other five show "Coming soon" until their steps are built |
| 7.3 | Actions tab: try to turn Speed off | Stays on | P (sim) | |
| 7.4 | Settings > More > Color Choices (#33) | Three checkboxes, all on by default | P (sim) | |
| 7.5 | Color step with all merges on | Picker shows Black, Purple, Blue, Green, Yellow, Red, White, Unknown | P (sim) | |
| 7.6 | Color step saved as Teal (merges off), then turn Simplify Blues on | Picker and middle panel show Blue; Play waits for any blue | P (code) | Generates `not in (color.BLUE, color.AZURE, color.TURQUOISE)` |
| 7.7 | Color step with merges on, on a hub | Showing any color in the group ends the wait | robot | |
| 7.8 | Settings > More > Undo (#39) | Off by default; no Undo/Redo buttons | P (sim) | |
| 7.9 | Undo set to "Undo and Redo" | Undo and Redo appear left of the Simulated badge, grayed out until there is a change | P (sim) | |
| 7.10 | Save a step, Add Step, then Undo twice and Redo twice | Each Undo steps back (step count too); Redo puts them back | P (sim) | |
| 7.11 | Undo while a program runs, or with unsaved edits | Undo and Redo are grayed out | P (sim) | Enabled again after the run ends |
| 7.12 | Drag a step in the Run Menu, then Undo | Old order comes back | P (sim) | Drag worked under automation |
| 7.13 | Change the step count in Settings, then Undo | Nothing to undo (history clears) | P (sim) | |
| 7.14 | Reload the page | Actions, Color Choices and Undo settings kept | P (sim) | |
| 7.15 | Keyboard on the Actions tab | Tab moves between switches with a visible focus ring; Space can't break a rule | P (sim) | |
| 7.16 | Each Color Choices box off on its own | Only that group's colors come back | P (sim) | Blues off: 10 circles; Pink or Orange off: 9 |
| 7.17 | Undo limit | Six saves: Undo works 5 times, then grays out | P (sim) | |
| 7.18 | Undo, then save a new change | Redo grays out | P (sim) | |
| 7.19 | Existing steps (Speed, Wait, Button, Color): Test and Play | Same Python as before this branch | P (sim) | Also locked by snapshot tests |
| 7.20 | Themes: Retro, Clean, Pastel, plus high contrast and reduce motion | New screens readable; nothing clipped or overlapping | P (sim) | Screenshots reviewed |
| 7.21 | Saved Teal step with Simplify Blues on: Run Menu step icon | Blue droplet, like the rest of the app | Fixed (sim) | Was F. `RunMenu.jsx` now passes the saved color through `getDisplayColor`: teal `#40E0D0` with merges off, blue `#3C90EE` with Simplify Blues on |

Full click-through 2026-12-15: 25 automated checks, all pass except 7.21 (fixed later on `features-display-options`); no console errors.

**Found while checking (not caused by this branch)**

- Dyslexia font and Large text: font sizes (and, for Large text, spacing) become invalid
  because `--font-scale-factor` and `--spacing-scale-factor` are never defined
  (`tokens.css`, `body.dyslexia-font` and `body.large-text`). Color circles shrink to
  4 px slivers; with Large text the whole layout squeezes (step labels and description
  text overlap). The new ACTIONS tab label runs into LANGUAGE under the dyslexia font.

## 8. Settings-driven features: branch `features-direction-lights` (2026-12-15)

Clockwise, Counterclockwise and Stop (#36) and Hub light (#37). Simulated hub at 1280×800;
*(sim)* results from an automated browser run (52 of 56 checks pass, no console errors;
the 4 misses are script expectations, see 8.18 and 8.19). Screenshots in
`notes/screenshots-branch2/`. Generated Python is locked by `codeGenerator.output.test.js`.

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 8.1 | Settings > Actions: turn Clockwise on | Stop turns on and locks; Speed can now be turned off | P (sim) | |
| 8.2 | ACTION picker with every option on | Speed, Clockwise, Counterclockwise, Stop, Lights | P (sim) | Picker follows the settings; kept after reload |
| 8.3 | Clockwise step | One row per motor: picture plus slow/medium/fast bars; tapping a bar again leaves that motor out | P (sim) | |
| 8.4 | Counterclockwise step | Bars mirrored; picture spins counterclockwise in the counterclockwise color | P (sim) | |
| 8.5 | Stop step | One bar per motor, "STOP" or "KEEP GOING"; only STOP motors are stopped | P (sim) | |
| 8.6 | Lights step | 11 circles, Off first; "Pick a color" until one is chosen; hub picture lights up | P (sim) | |
| 8.7 | Run Menu names and icons | Speed animal (flipped for Counterclockwise), stop circle, lightbulb in the color, or lightbulb-off | P (sim) | |
| 8.8 | Descriptions (English and Spanish) | e.g. "Motor A turns clockwise at fast speed.", "The hub light turns red.", "La luz del hub se pone de color azul." | P (sim) | Icon reading level shows the matching icons |
| 8.9 | Test code: Clockwise / Counterclockwise | `motor.run(port.A, -1000)` / `motor.run(port.A, 660)` | P (code) | Same sign as the Speed dashboard's right/left bars |
| 8.10 | Test code: Stop | `motor.stop(port.A)` for STOP motors only | P (code) | |
| 8.11 | Test code: Lights | `from hub import light, port, sound`, `import color`, `light.color(light.POWER, color.RED)` | P (code) | |
| 8.12 | Test code: Lights Off | `light.color(light.POWER, color.BLACK)` | P (code) | SPIKE 3 documents no `light.off`; changed from it after a docs check |
| 8.13 | On a hub: Clockwise and Counterclockwise | Motor turns the way the step says | robot | Also settles the Speed step description, which calls positive speeds clockwise |
| 8.14 | On a hub: Lights, a color then Off | Power button light shows the color, then goes dark | robot | Confirms BLACK turns the light off |
| 8.15 | On a hub: Stop step mid-program | Chosen motors stop; others keep going | robot | |
| 8.16 | Turn Counterclockwise off with a saved Counterclockwise step | Saved step still shows, edits and runs; new steps don't offer it | P (sim) | |
| 8.17 | Undo and Redo across new steps, then reload | Steps come back as saved | P (sim) | |
| 8.18 | Dyslexia font, all three themes | Picker names fit; light and color circles full size; Run Menu icon not crushed | P (sim) | Fixed `--font-scale-factor` for dyslexia only; soft hyphen in "Counterclockwise". Script misread the enlarged selected circle (34 px) as a fail |
| 8.19 | Run Menu "Counterclockwise" in the normal font | Fits beside its icon | P (sim) | Wraps as "Counter-/clockwise"; script expected one line |
| 8.20 | Themes, high contrast, reduce motion | New screens readable; motor picture doesn't spin with reduce motion | P (sim) | Pastel Stop bar: "STOP" text is low contrast on pink |
| 8.21 | Large text | Unchanged by this branch | P (sim) | Large text is unfinished; left as it was |
| 8.22 | Spanish descriptions with a color (light or color sensor) | Color dot after the color word, as in English | P (sim) | `rosa`, `azul claro` and the rest; `azul claro` is one light-blue dot. Sheet 6 |
| 8.23 | Spanish color names | Pink reads "rosa", Light Blue "azul claro" | P (sim) | Were "pink" and "azur" in `es.json` |
| 8.24 | Spanish light descriptions, gender | "Luz de color rojo", not "Luz rojo" | P (code) | Colors always follow "de color" or "detecte", so the masculine name is correct |
| 8.25 | Color step set to Unknown | "Wait until Color Sensor D sees nothing." / "...no vea nada."; middle panel "WAIT TO SEE NOTHING"; "?" dot | P (sim) | Was "detects unknown". Color steps now say "sees" (es "vea") at every level but advanced, which keeps "detects". The picker's "Unknown" label is unchanged |
| 8.26 | Spanish "Esperar" at the icon reading level | Timer icon, like English "Wait" | P (sim) | |

## 9. Settings-driven features: branch `features-position-endofrun` (2026-12-15)

Motor position (#38) and End of run. Defaults chosen: medium speed (660), shortest path,
motors in one step move together and the step waits for all of them. Simulated hub at
1280×800: 28 of 29 automated checks pass, no console errors (9.6 below; the miss was the
script pressing TEST before saving). Screenshots in `notes/screenshots-branch3/`.

| # | Step | Expected | Result | Notes |
|---|---|---|---|---|
| 9.1 | Settings > Actions | Motor Position can be turned on; no "Coming soon" left | P (sim) | Still off by default until tested on a hub |
| 9.2 | New Position step | One dial per motor, gray, "Turn the dial"; Next hidden until a motor is set | P (sim) | Untouched dials wiggle twice |
| 9.3 | Turn a dial with the arrow keys or by dragging | Snaps to 45°; green arc and "+90°" for clockwise, yellow and "−90°" for counterclockwise; Home goes to 0 | P (sim) | Screen reader hears "90 degrees clockwise". Keyboard focus brightens the track and ticks (no blue ring, to match the board) |
| 9.4 | ✕ next to a set motor | Leaves that motor out of the step | P (sim) | |
| 9.5 | Second Position step | Each dial starts where the earlier step left it; setting the same angle shows "No change" | P (sim) | |
| 9.6 | Test and Play code | `await motor.run_to_absolute_position(port.A, 90, 660, direction=motor.SHORTEST_PATH)`; two motors start together, then `await` each | P (code) | +180 is sent as -180 (same spot) |
| 9.7 | Saved step | Middle panel shows each dial "MOTOR A TO +90°"; Run Menu "Position" with a crosshair | P (sim) | |
| 9.8 | Descriptions | "Motor A turns to the +90° mark." / "Motor A gira a la marca +90°."; icon level shows the crosshair and angle | P (sim) | |
| 9.9 | Settings > Steps > When the Program Ends | Three choices, Stay selected; kept after reload; arrow keys move between them | P (sim) | |
| 9.10 | Play with "Go Back to Where They Started" | Program remembers `motor.absolute_position` for each motor it uses and turns back at the end | P (code) | Test never adds it |
| 9.11 | Play with "Go Back to 0" | Every motor the program uses turns to 0 at the end | P (code) | Programs with no motors add nothing |
| 9.12 | Themes, high contrast, dyslexia font, reduce motion | Dials readable; same size with dyslexia font; no wiggle or turning animation with reduce motion | P (sim) | |
| 9.17 | Screen sizes 1024×768, 1366×768, 1440×900, 1920×1080, 2560×1440, 768×1024 | Dials scale with the screen (95 to 219 px), stay inside the dashboard, no overlap; End of run cards fit | P (sim) | Fixed: dial was a fixed 132 px and labels wrapped at 1920+. Portrait scrolls, as it already did with a Speed step. Sheets 4 and 5 |
| 9.18 | Python checked against the SPIKE 3 docs | `run_to_absolute_position(port, position, velocity, *, direction=...)` returns an awaitable; `motor.SHORTEST_PATH` is a direction constant; `motor.absolute_position(port)` returns -180 to 179 | P (docs) | Starting both moves and then awaiting each is not shown in the docs: 9.14 checks it |
| 9.13 | On a hub: Position step | Motor stops at the chosen mark, by the shortest way | robot | |
| 9.14 | On a hub: two motors in one step | Both move at the same time; next step starts after both arrive | robot | Relies on starting both moves, then awaiting each |
| 9.15 | On a hub: +180° | Motor goes to the spot opposite 0 | robot | |
| 9.16 | On a hub: each End of run choice | Stay does nothing; Start returns to the start; 0 returns to the 0 mark | robot | Checks `motor.absolute_position` |

## 10. Display options: branch `features-display-options` (2026-12-15)

Step 1 of the hide-labels settings: sub-options under Motor Position in Settings > Actions.
Less is the default: angle hidden, quarter-turn dial, no "Turn the dial" / "No change" line,
no ✕ button. Hidden text stays in the dial's screen-reader words. Generated code is
unchanged; the description panel follows the angle setting. Simulated hub at 1280×800: 19 of 19
automated checks pass, plus 4 description checks, no console errors. Step 2 (Stop, Lights):
6 of 6. Step 3 (Sense tab, auto-wait): 14 of 14. Step 4 (Labels): 8 of 8.
Screenshots in `notes/screenshots-display/`.

| # | Step | Expected | Result | Notes |
|---|------|----------|--------|-------|
| 10.1 | Actions tab, Motor Position on | Sub-options: Show the angle (Hidden), Dial steps (Quarter turns), two switches off | pass | |
| 10.2 | Arrow keys in the angle group | Moves the choice (real radios) | pass | |
| 10.3 | Pick Degrees, reload | Choice kept (`displayOptions` in localStorage) | pass | |
| 10.4 | Turn Motor Position off | Sub-options hide | pass | |
| 10.5 | Default dashboard | 4 tick marks, no status line, no ✕; aria-valuetext still in words | pass | |
| 10.6 | Default: Arrow Right once | Quarter turn (+90); no text shown | pass | |
| 10.7 | Default: click a dial at 60° | Snaps to the nearest quarter (+90) | pass | |
| 10.8 | Default: middle panel | "MOTOR A" with no angle | pass | |
| 10.9 | Fractions + eighths + both switches | 8 ticks, "Turn the dial", ✕ shown | pass | |
| 10.10 | Fractions: +90, −45, 180 | "¼" ↻, "⅛" ↺, "½" ↻ | pass | Direction shown by an arrow, not a minus sign |
| 10.11 | Fractions: middle panel | "MOTOR A TO ⅛", "MOTOR B TO ½" | pass | |
| 10.12 | Status switch on, set to where it already is | "No change" | pass | |
| 10.13 | Degrees: one step left | "−90°"; middle panel "MOTOR A TO −90°" | pass | |
| 10.14 | Play code | `run_to_absolute_position(port.A, -90, 660, ...)` unchanged | pass | |
| 10.15 | Retro, Modern, Pastel, high contrast, dyslexia | Tab and dials readable, nothing clipped | pass | Pastel yellow arrow and fraction are faint (same as the existing Pastel status color) |
| 10.16 | Saved 45° step with Quarter turns | Shows at 45°; the next arrow press snaps to a quarter | hand | |
| 10.17 | Description panel, Hidden | "Motor A turns to the chosen spot." (no numbers) | pass | |
| 10.18 | Description panel, Fractions | "Motor A turns to ¼ turn clockwise."; es "gira a ¼ de vuelta en sentido horario."; 0 is "its 0 mark" | pass | |
| 10.19 | Description panel, Degrees | "Motor A turns to the +90° mark." (unchanged) | pass | |
| 10.20 | Icon reading level, Fractions | Port, crosshair, "¼", turn arrow | pass | Hidden shows port and crosshair only |
| 10.21 | Actions tab, Stop and Hub Lights on | Each shows one sub-option switch, off by default | pass | Step 2 |
| 10.22 | Stop default | Bars have no words; solid red bar vs dashed outline; aria-pressed and aria-label unchanged | pass | A tooltip still names the state |
| 10.23 | Stop words on | "Keep going" / "Stop" on the bars | pass | |
| 10.24 | Lights default | No "Hub Light" heading, no "Hub Light: Red" line, no "Light Color" heading; hub picture centered | pass | Circles keep their "Light Red" labels |
| 10.25 | Lights labels on | Headings and preview line shown | pass | |
| 10.26 | Modern, Pastel, high contrast | Stop bars and light circles readable | pass | |
| 10.27 | Settings > Sense tab | After Actions; Wait, Button, Color switches on; each has sub-options; Pacing switch off | pass | Step 3. 8 tabs fit at 1024 and 1920; portrait scrolls the tab bar like before |
| 10.28 | Turn sense steps off | Last one on is locked ("At least one sense step must stay on."); SENSE picker hides the ones turned off | pass | Fixed: the Sense picker was given the full list |
| 10.29 | Wait default | 3 dots, no "seconds" word; aria-valuetext "3 seconds"; + stops at 10 | pass | |
| 10.30 | Wait Number / Words; longest 60 | "3"; "3" + "seconds"; can go past 10 | pass | Saved waits over 10 show as a number |
| 10.31 | Button default | No PRESSED / RELEASED words; the slider is now a keyboard switch (Space/Enter, role="switch") | pass | Words on shows all three |
| 10.32 | Color default | No "Current Color" line or "WAIT FOR COLOR" heading; sensor box centered; swatches keep labels | pass | Names on shows both |
| 10.33 | Auto-wait off | Play code unchanged | pass | |
| 10.34 | Auto-wait on | Play: `await runloop.sleep_ms(1000)` after each action, not when the next step is a Wait; Test of an action pauses 1000 ms instead of 500 | pass | Unit tests cover the Wait rule |
| 10.35 | On a hub: auto-wait on, Speed then Stop | Motor runs about 1 second, then stops | robot | |
| 10.36 | Themes and dyslexia font | Sense tab and Wait dots readable | pass | Dots sample drawn (the "•••" character was a block in the dyslexia font) |
| 10.37 | More tab > Labels | Port letter only (default) or full names; Show captions off by default | pass | Step 4. Help text points to Use Command Labels in the Steps tab, a different setting |
| 10.38 | Default dashboards | Row headers "A", "B", "C", "D" (larger letter); screen readers hear "Motor A" | pass | |
| 10.39 | Default middle panel | Position "A" + "¼" (no MOTOR, no TO); hub light, timer: picture only; button "C"; color "D" | pass | Values follow their own settings (angle, color names, button words, wait display) |
| 10.40 | Middle-panel blocks | Each has a full aria-label, e.g. "Motor A to +90°", "Color sensor D: wait for blue" | pass | |
| 10.41 | Full names + captions + names | "MOTOR A TO ¼", "HUB LIGHT RED", "PRESSED BUTTON C", "COLOR SENSOR D WAIT FOR BLUE"; Wait shows "WAIT FOR" | pass | |
| 10.42 | Wait in the middle panel | No number with Dots (the blocks show it); "SECONDS" only with Words | pass | |
| 10.43 | Reduce motion on: the 9 transition presets in `tokens.css` (`--transition-selection`, `-color`, `-position`, `-standard`, `-fast`, `-slow`, `-bounce`, `-spring`, `-pulse`) | Each reads `0ms` | pass (sim) | Was 150–500 ms: the presets resolve `var()` on `:root`, so zeroing the durations on `body` missed them. Used by the color sensor and hub light dashboards |
| 10.44 | Pastel: text on error-colored fills (dismiss and error buttons; STOP bars moved to 10.45) | Readable | pass (sim) | Was cream on pink, 2.09:1. Now the theme's `--color-error-contrast` (black), 9.64:1, through a new Pastel-only `--color-on-error`. Retro (4.17) and Modern (5.15) unchanged; high contrast unchanged (red fill, white or dark text). Screenshot `9-pastel-stop-contrast.png` |
| 10.45 | Active STOP (Stop step bars, Speed stop bar), Run Menu Stop icon, Code Track Stop picture: Retro, Modern, Pastel, Retro + high contrast, Pastel + high contrast | Sign red (200,16,46) with white text or icon, 5.88:1, in every mode | pass (sim, 20/20) | Fixed token `--color-stop-sign`, not changed by themes or high contrast. Screenshot `10-stop-sign-wait-number.png` |
| 10.46 | Wait with Dots: the dashboard and the Code Track timer | Dots and the number together; the dots centered over the number | pass (sim) | The number used to be hidden in dots mode (teacher decision 2) |
| 10.47 | High contrast: Position dial | Blue arc clearly stronger than the track | pass (sim) | The track was 6 px white, the same as the arc; now 2 px. Screenshot `11-hc-position-ring.png` |
| 10.48 | `--transition-normal` defined | 250 ms; 0 ms with reduce motion | pass (sim) | About 100 transitions that never ran now animate |
| 10.49 | Unused `InstructionDisplay.jsx` deleted | Build and tests still pass | pass | |

Regression run after the 7.21, reduce-motion and Pastel fixes (2026-12-15): display-option scripts 51/51 pass (position 19, descriptions 4, step 2 6, step 3 14, step 4 8), no console errors. The older Branch 1 and Branch 2 scripts show 14 failures, all from later deliberate changes, not regressions: they expect "Coming soon" rows and six switches (all actions are built now and sub-option switches were added), and visible "KEEP GOING"/"WAIT FOR" text (hidden by default since steps 2–4). The one behavior behind them was rechecked directly: a saved Teal step with Simplify Blues on is labeled "Color sensor D: wait for blue" and described as "sees blue". Branch 3: 3/3.

## 11. Design lead picks 4b and 9b: branch `features-council-picks` (2026-12-15)

Mockups: `notes/design-council/options-mockups.png`. Screenshots: `notes/screenshots-display/12-empty-code-track.png`, `13-port-chip.png`.

**Rolled back 2026-12-18 (Jenn):** the CHOOSE prompt from `d78bf9d` (4b) and the Group D state display built on it are fully reverted. ACTION and SENSE are chosen only in the Command Panel; the Code Track is a summary, not a control. An empty step shows "No instruction configured" again. The rows below are kept as history and no longer apply.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 11.1 | Empty Code Track (4b) | CHOOSE, then ACTION and SENSE buttons, then an arrow toward the real buttons; "No instruction configured" gone | pass (sim) | |
| 11.2 | Tap ACTION in the Code Track | Panel switches to Action and shows its steps; both ACTION buttons green | pass (sim) | Goes through the panel's own handler, so mission rules apply |
| 11.3 | Choose SENSE on the real buttons | Code Track's SENSE turns green too | pass (sim) | |
| 11.4 | Save, then go to the next empty step | The mirror comes back with nothing chosen; the saved step shows its block | pass (sim) | |
| 11.5 | Not editing, or a mission hides or locks ACTION / SENSE | Pictures show without button frames and can't be tapped | not run | Code path only (`available` flag) |
| 11.6 | 4b in portrait (768×1024) | One row; arrow points down to the real buttons | pass (sim) | Existing problem: in portrait the Code Track is 60 px tall and the TEST button and step arrows overlap whatever it shows |
| 11.7 | 4b: Retro, Modern + high contrast, Pastel, dyslexia; 1024 and 1920 | Readable, nothing clipped | pass (sim) | Mirror buttons one size larger in landscape |
| 11.8 | Port labels, default (9b) | PORT above the letter in a chip, on dashboards and in the Code Track | pass (sim) | |
| 11.9 | Settings > More > Labels | Two choices: PORT and the letter (default), Full names. The chip always has PORT (design lead request) | pass (sim) | An older saved "letter only" becomes PORT and the letter |
| 11.10 | Screen readers | Hear "Motor A" (hidden text), not "PORT A" | pass (sim) | Fixes the earlier aria-label on a plain span, which most screen readers ignore |
| 11.11 | Regression | Earlier scripts | pass: 81 checks, 8 scripts, no console errors | Test scripts now ignore the screen-reader-only text |

## 12. Design lead picks 3b, 10a and 6b: branch `features-council-picks` (2026-12-15)

Screenshots: `notes/screenshots-display/14-button-choices.png`, `15-auto-wait-substep.png`, `16-voice-sounds.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 12.1 | Button step (3b) | Two raised picture buttons, Pressed and Released; the chosen one has a check; no slider | pass (sim) | Retro, Modern + high contrast, Pastel, dyslexia |
| 12.2 | Button words | PRESSED / RELEASED shown by default; Display options can turn them off | pass (sim) | Default changed from off to on |
| 12.3 | Button keyboard | Arrow keys switch the choice and move focus; screen reader hears a radio group "Button C: wait until" | pass (sim) | |
| 12.4 | Saved Released step | Code Track shows RELEASED | pass (sim) | |
| 12.5 | Auto-wait sub-step (10a) | An indented WAIT 1 box under an action that isn't followed by a Wait; none after an action followed by a Wait | pass (sim) | |
| 12.6 | Tap the sub-step | Opens − / + with dots and number; two taps of + make 3 | pass (sim) | Max follows the Wait "longest" setting |
| 12.7 | Code for a 3-second pause | Play: `# Auto-wait: 3 seconds after this action`, `sleep_ms(3000)`; Test pauses 3 s | pass (sim, unit test) | Steps without a set pause keep 1 s |
| 12.8 | Step arrows | Skip the sub-step (it is not a step) | pass (sim) | |
| 12.9 | Undo, and re-saving the action | Undo takes back one second; re-saving keeps the pause | pass (sim) | |
| 12.10 | Fun sounds (6b) | On by default: a boing on save, a short tune when Play finishes on the robot | pass (sim, notes counted) | Off with Fun sounds off or Reduce Sound Effects on. Robot "finish" tune needs a robot check |
| 12.11 | Read each step aloud | Automatic: on at Icon only, off at other levels; the teacher can force on or off and go back to automatic | pass (sim) | |
| 12.12 | Voice tab | New Sounds section: "Read each step aloud" and "Fun sounds" switches | pass (sim) | |
| 12.13 | Port label always has PORT | Saved "letter only" shows PORT and the letter | pass (sim) | |
| 12.14 | Hear the sounds with headphones | Boing and finish tune are short and not too loud at default volume | not run | Needs a person |
| 12.15 | Regression | All earlier scripts | pass: 96 checks, 9 scripts, no console errors | Scripts updated for the new defaults (button words on, PORT always shown) |

## 13. Design review feedback round: branch `features-council-picks` (2026-12-15)

Plan: `notes/design-review-plan.md`, Groups A–I. The paused sight-words work arrived as the user's WIP commit `3f22f55` (sight words always shown, clock-hand Position icon), merged before Group B. Groups B and C build on it.

### Group A: "More below" fade

Screenshots: `notes/screenshots-display/17a-more-below-top.png`, `17b-more-below-bottom.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.A1 | Each of the 8 tabs at the top, 1280×800, 1024×768, 768×1024 | Fade and ⌄ only on tabs with more content below (Reading and Language never) | pass (sim, 24 tab views) | Measured on the scrolling `.settingsContent` div, not the wrapper |
| 13.A2 | Scroll to the bottom of each scrollable tab | Fade and ⌄ hidden | pass (sim) | Was always shown |
| 13.A3 | Scroll back up from the bottom | Fade and ⌄ come back | pass (sim) | 58 checks for A1–A3, no console errors |
| 13.A4 | Content grows in place: Actions at 768×1024 (fits with all off), turn on all 6 switches | Hint appears once the new options overflow | pass (sim) | ResizeObserver on the content |
| 13.A5 | Change tab while scrolled to the bottom | New tab opens at the top, hint rechecked | pass (sim) | New: the shared scroll position used to carry over between tabs |
| 13.A6 | Jest, build, hardcoded colors | 103/103 pass; no new build warnings (72 lines before and after); no hex, `white`, `black` or `rgba(` added | pass | |

### Group B: sight words, Button fit, Stop as a switch

Builds on `3f22f55` (removed `button.words` and `stop.words`). `position.leaveOut` (plan B1) moves to Group C, so it goes out together with the Position reset mark that replaces the ✕.

Screenshots: `notes/screenshots-display/18a-button-fit-1024.png`, `18b-button-fit-768.png`, `19a-stop-switch.png`, `19b-stop-switch-modern-hc.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.B1 | Button choices at 1000×800, 1280×800, 1920×1080, 768×1024 (side by side) and 1024×768 (stacked) | Both choices fully inside the panel | pass (sim) | Choices wrap instead of overflowing; the live-state box sits under them |
| 13.B2 | PRESSED / RELEASED words | Always shown; no hide switch in Settings | pass (sim) | |
| 13.B3 | Stop step, 2 motors | Both bars start off: gray, knob left, word STOP | pass (sim) | |
| 13.B4 | Off-bar text contrast | ≥ 4.5:1 in every theme | pass | Retro 7.17, Modern 9.30, Pastel 5.27; with high contrast 16.67, 21.00, 9.28 |
| 13.B5 | Turn bar A on (click and Space) | Stop-sign red rgb(200,16,46), knob right, STOP stays; bar B stays off | pass (sim) | 5.88:1 in all 6 theme modes |
| 13.B6 | Screen reader semantics | `role="switch"`, `aria-checked`, `aria-label="Stop motor A"` | pass (DOM) | Replaces aria-pressed and the tooltip |
| 13.B7 | Program end Stop step in the Code Track | STOP word kept | pass (sim) | Not changed by this group |
| 13.B8 | Motor Stop step block in the Code Track | — | decided 2026-12-16: follow-up | Shows the motor face at speed 0 with PORT A, no STOP word. **Decision:** move toward a standard stop sign: a red octagon with white "STOP" when large enough, the octagon alone when small. Today every stop uses `CircleStop` (circle with a square): Action picker button, Stop dashboard bars, end-of-program Code Track block (with a STOP label under it) and Run Menu tiles. Not started. Use theme tokens for the red and white so high contrast still works |
| 13.B9 | Jest, build, hardcoded colors | 104/104 pass; no new build warnings; no hex, `white`, `black` or `rgba(` added | pass | One `80px` picture width, matching the existing 100×80 picture size |
| 13.B10 | Robot: Stop step with A on, B off | A stops, B keeps running | user to run | |

### Group C: Position symbol, motor reset mark, speed bars

Screenshots: `notes/screenshots-display/20a-speed-bars-reset-ccw.png`, `20b-speed-bars-reset-768.png`, `20c-position-reset.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.C1 | Clock-hand Position icon (from `3f22f55`) in the step button, dashboard angle and description panel | Shown; description icon the same size as the other concept icons | pass (sim) | 28×28 px, like the Clockwise arrows |
| 13.C2 | Clockwise and Counterclockwise bars at 1024×768, 768×1024, 1280×800 | Slow, medium, fast left to right in both steps; icons face right | pass (sim) | Reversed order and flipped icons removed |
| 13.C3 | Bar heights | Slow < medium < fast, bottoms aligned; slow keeps the old 60 px at the base scale | pass (sim) | Heights are `--spacing-5` × 3, 4, 5, so they follow each screen size (1024: 39/52/65; 1280: 54/72/90) |
| 13.C4 | Rows fit | Whole row inside the panel at 768 portrait and 1024 wide | pass (sim) | |
| 13.C5 | Reset mark (↶) in Clockwise, Counterclockwise and Position | Hidden until that motor has a setting; then shows at the top right of that row only; header does not jump | pass (sim) | `aria-label="Reset Motor A: leave it out of this step"` |
| 13.C6 | Use the reset mark (click and Enter) | Motor left out: bars all off, or Position "Not moved by this step"; mark hides | pass (sim) | Tapping the selected bar again still works too |
| 13.C7 | `position.leaveOut` removed | No ✕ even with an old saved `leaveOut: true`; no "Show ✕ to leave a motor out" row in Settings | pass (sim, jest) | Old value dropped by `normalizeDisplayOptions` |
| 13.C8 | Screen reader bar labels | Unchanged, e.g. "Motor A slow counterclockwise" | pass (DOM) | |
| 13.C9 | Speed step slider bars | Unchanged | pass (code) | `MotorDash` doesn't use the changed stylesheet |
| 13.C10 | Jest, build, hardcoded colors | 104/104; no new build warnings (73 lines); no hex, `white`, `black`, `rgba(` or px added | pass | 61 sim checks, no console errors |
| 13.C11 | Reset mark size | — | decided 2026-12-16: leave as is | Same size as the old ✕: 1.5 × the base font (about 24 px at 1280). Below the 44 px touch target. Make it bigger? **Decision:** leave the size as is; the control is used rarely. |
| 13.C12 | Robot: Clockwise A medium, reset B; Position A +90°, then reset | A turns at medium; B doesn't move. Position reset motor stays put | user to run | |

### Group D: Code Track shows the current state

Screenshots: `notes/screenshots-display/21a-codetrack-state-action-cw.png`, `21b-codetrack-state-portrait.png`.

**Rolled back 2026-12-18 (Jenn):** the CHOOSE prompt from `d78bf9d` (4b) and the Group D state display built on it are fully reverted. ACTION and SENSE are chosen only in the Command Panel; the Code Track is a summary, not a control. An empty step shows "No instruction configured" again. The rows below are kept as history and no longer apply.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.D1 | New step, nothing chosen (1280×800, 768×1024) | CHOOSE, ACTION and SENSE buttons, arrow | pass (sim) | Unchanged |
| 13.D2 | Choose ACTION or SENSE | CHOOSE, buttons and arrow gone; only the type's icon and word, as text | pass (sim) | |
| 13.D3 | Choose each of the 9 steps | Type, then the step's icon and word: stacked with a ⌄ in landscape, one row with › in portrait | pass (sim) | Same icons as the step buttons; Button's icon flipped like its button |
| 13.D4 | Switch ACTION → SENSE after choosing a step | Step cleared; shows SENSE only | pass (sim) | |
| 13.D5 | Save with Next | Saved block shows; the new step shows CHOOSE again | pass (sim) | Going back to a saved step shows its block |
| 13.D6 | Code Track "Choose Sense" on a new step | Chooses SENSE in the panel too | pass (sim) | |
| 13.D7 | State text contrast, 3 themes × high contrast | ≥ 4.5:1 | pass | 9.28–21.00. A green step word was tried and dropped: 3.05 Modern, 3.11 Pastel |
| 13.D8 | Long word: COUNTERCLOCKWISE at 1024×768, dyslexia font | Fits the code column | pass (sim) | Fills it exactly with large text |
| 13.D9 | Jest, build, hardcoded colors | 105/105 (new channel test); no new build warnings; none added | pass | 38 sim checks, no console errors |
| 13.D10 | Mission mode, ACTION / SENSE locked | Pictures without frames before a choice; state after | not run | No mission in the simulator run |

### Group E: reading levels are presets for the step words

Screenshots: `notes/screenshots-display/22a-reading-custom-1280.png`, `22b-reading-warning-1280.png`, `22c-reading-warning-HC-1280.png`, `22e-reading-cards-1024.png`, `22e-reading-cards-768.png`.

Default change: a fresh install now starts at the Intermediate preset (words for the wait, fractions on the dial, captions on). Before, the defaults were the "less text" values. Saved settings keep their values; a teacher with the old defaults sees "Intermediate (custom)".

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.E1 | Fresh settings, Reading tab | "Words on the steps: Intermediate", not custom; Wait words, angle fractions, PORT A | pass (sim) | 5 cards: Wait, Position, Lights, Color, Labels |
| 13.E2 | Choose Beginner with no custom choices | Applies at once, no warning; dots, angle hidden; Dial steps and Longest wait unchanged | pass (sim) | Saved to `customizationSettings` |
| 13.E3 | Change one word setting | Heading shows "(custom)" | pass (sim) | |
| 13.E4 | Choose another level while custom | Bar: "Advanced will replace 1 custom choice." Change / Cancel, focus on Change | pass (sim) | Also when tapping the current level, to go back to its preset |
| 13.E5 | Cancel | Level and custom choice kept; bar gone | pass (sim) | |
| 13.E6 | Change (Enter) | Advanced preset applied (full port names); not custom | pass (sim) | |
| 13.E7 | Icon level | Dots, no captions, no color names, no lights labels, no dial status text; Wait dashboard shows no "3 seconds" | pass (sim) | |
| 13.E8 | Actions and Sense tabs | Only Dial steps (Position) and Longest wait (Wait); no word settings | pass (sim) | Lights and Color subs have no options row now |
| 13.E9 | More tab and every other tab | No Port names or captions (moved to Reading) | pass (sim) | |
| 13.E10 | Dashboards follow the preset | Advanced: MOTOR A on Clockwise | pass (sim) | |
| 13.E11 | Layout 1280×800, 1024×768, 768×1024 | Cards inside the section, 2 a row (1 at 768 portrait); warning bar fits; nothing overflows | pass (sim) | A first try let 4 narrow cards a row at 1024 and wrapped the segments; fixed with a 340 px card minimum |
| 13.E12 | Contrast: warning, Change, Cancel, headings; 3 themes × high contrast | ≥ 4.5:1 | pass | 9.28–21.00. Green Change text was tried and dropped (3.05 Modern, 3.11 Pastel); Change now has a thick selected-color border and bold panel text |
| 13.E13 | Jest, build, hardcoded colors | 112/112 (7 new preset tests); no new build warnings (73 lines); none added | pass | 41 sim checks, no console errors |
| 13.E14 | Change / Cancel button size | — | decided 2026-12-16: leave as is | About 30 px tall, below the 44 px touch target (same question as 13.C11). **Decision:** leave the size as is; the control is used rarely. |
| 13.E15 | Open questions from `notes/reading-presets-plan.md` | — | decided 2026-12-16: keep as built | Beginner wait (dots only, or dots + "3 seconds"); whether Advanced and Complex drop icons beyond the description panel; Longest wait and Dial steps kept out of the presets for now **Decision:** Beginner wait stays dots + number (●●● 3). "No icons" at Advanced and Complex applies to the description panel only; dashboards and Code Track keep their pictures. Longest wait and Dial steps stay out of the presets, as in the approved plan. |
| 13.E16 | Robot: Icon level, Wait 3 + Clockwise A; then Complex | Runs the same at both levels; only words change | user to run | |

### Group F: delays

Screenshots: `notes/screenshots-display/23a-pause-open-1280.png`, `23b-pause-deleted-1280.png`, `23c-actions-pacing-1280.png`, `23d-pause-open-768.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.F1 | Settings: Sense and Actions tabs | "Wait after each action" is on Actions under Pacing; gone from Sense | pass (sim) | Renamed from "Wait 1 second after each action" |
| 13.F2 | Pause length (1, 2, 3 seconds) | Shows under the switch when on; saved as `autoWaitDefault`; hidden when off | pass (sim) | Old saved settings with no value use 1 second |
| 13.F3 | Default 2 s: Run Menu row and Play | "WAIT 2"; Play has `# Auto-wait: 2 seconds after this action` + `sleep_ms(2000)` | pass (sim) | The comment now always says "after this action" |
| 13.F4 | Change the default to 3 | Pauses with no value of their own follow it | pass (sim) | A pause changed with − / + keeps its own value |
| 13.F5 | Open the WAIT box | ✕ in the top-right corner (`Delete the pause after step 1`); − stops at 1 | pass (sim) | ✕ is about 32 × 22 px, below a 44 px touch target |
| 13.F6 | ✕ | WAIT row replaced by a faint "+ WAIT"; focus moves to it; Play has no pause after that step | pass (sim) | Saved as `autoWaitSeconds: 0` |
| 13.F7 | Step arrows and NEXT | Skip the pause and the "+ WAIT" | pass (sim) | Not a step: unchanged |
| 13.F8 | Undo after ✕ | Pause comes back with its old length | pass (sim) | Through the existing `updateSlotData` event |
| 13.F9 | Edit and re-save the step | Pause stays deleted | pass (sim) | Fixed `App.js`: it kept a pause only when it was truthy, so 0 came back as the default |
| 13.F10 | "+ WAIT" | Pause back at the Settings default; focus on the WAIT row | pass (sim) | Removes the step's own value |
| 13.F11 | Test of a step with its pause deleted | `sleep_ms(0)` | pass (sim) | As planned: Test uses 0. The robot check (F14) shows whether the motor turns long enough to see |
| 13.F12 | Contrast: ✕ and "+ WAIT", Modern, Pastel, Retro + HC; fits at 768 and 1024 | ≥ 4.5:1; box inside the Run Menu | pass | ✕ 7.28–16.67; "+ WAIT" 7.28–16.67. A 70% opacity try gave 3.51 in Pastel, so it is faint by gray color and no border instead |
| 13.F13 | Jest, build, hardcoded colors | 115/115 (3 new pause tests: 0, default 2, own value wins); no new build warnings; none added | pass | 36 sim checks, no console errors |
| 13.F14 | Robot: default 2 s; delete the pause after step 1; Play, then Test step 1 | 2 s pauses; none after step 1; Test with no pause is very short | user to run | |
| 13.F15 | Delete control size and icon | — | decided 2026-12-16: keep ✕, size as is | The feedback left trash can vs ✕ open; the plan chose ✕. Make it bigger? **Decision:** keep ✕; leave the size as is, since it is used rarely. |

Also fixed in passing: the Actions tab subtitle was printed twice.

### Group G: settings layout (teacher-facing)

Screenshots: `notes/screenshots-display/24-before-1280-<tab>.png` and `24-after-<1280|1024>-<tab>.png` for all 8 tabs; theme spot checks `24-theme-pastel-1280-reading.png`, `24-theme-hc-1280-actions.png`, `24-theme-hc-768-steps.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.G1 | Shared styles | One page title, one section heading, card grid (22rem columns), body sm, hints xs, all tabs | pass (sim) | New `styles/SettingsLayout.module.css`; tabs use `composes:` |
| 13.G2 | Actions and Sense | Step cards in a grid, each with its switch and options | pass (sim) | 2 columns at 1280 and 1024, 1 at 768 |
| 13.G3 | Steps | Two columns | pass (sim) | Left: step count, Apply, When the Program Ends. Right: Step Navigation Options. Ends moved left to balance the columns |
| 13.G4 | Voice | Voices in one row; Volume and Sounds side by side | pass (sim) | Voice cards now use the theme font (they used the browser font) |
| 13.G5 | More | Grid of cards; switches for on/off; no checkboxes | pass (sim) | Motion, Undo, Color Choices, Sound Effects. Undo (3 choices) is a segmented control. Title is now "More Settings" |
| 13.G6 | Theme | Accessibility and Reading Support side by side | pass (sim) | High contrast and OpenDyslexic are the same switch rows as other tabs |
| 13.G7 | Reading | Full width; word cards in the card grid | pass (sim) | 760px caps removed; 2 word cards a row at 1280 |
| 13.G8 | Language | Shared heading; languages in the card grid | pass (sim) | Not in the plan; done for one heading style across tabs |
| 13.G9 | Choice tiles | Separate tiles, label line 1, sample line 2, same height, no wrapping | pass (sim) | Mixed groups keep an empty line 2 (Hidden 61 px = Fractions). Groups where no choice has a sample (Dial steps, Longest wait, Undo) are one line tall |
| 13.G10 | Layout across themes and widths | No horizontal overflow, nothing outside the panel, equal tile heights, no wrap inside tiles | pass: 96/96 views | Retro, Modern+HC, Pastel, Retro+dyslexia × 1280, 1024, 768 × 8 tabs |
| 13.G11 | Text contrast, all settings text | 4.5:1 or better | pass: min 4.97 | Fixes below in "Found and fixed" |
| 13.G12 | Scroll height at 1280 (client 443) | Less scrolling | pass | Theme 819→603, Reading 805→746, Voice 881→496, Steps 1151→680, Actions 1073→737, More 1199→563 |
| 13.G13 | Regressions | groupE.js, groupF.js | pass | 41/41, 36/36, no console errors |
| 13.G14 | Jest, build, hardcoded colors | 115/115; no new warnings; none added | pass | Removed two old `rgba(…)` literals in Voice and More |
| 13.G15 | Pastel selected outline | Readable selected tile | open: design check | Selected tile is now a heavy `--color-secondary-high` outline with bold theme text (3.11:1 non-text in Pastel). Lighter than the old fill. Confirm it reads as selected |
| 13.G16 | Large text | — | not checked | Spacing tokens are still invalid in large text (see below) |

Found and fixed in passing:
- **Selected choice tile failed contrast**: white text on a green fill was 1.99:1 in Pastel. In high contrast the override never applied, because `body.high-contrast` inside a CSS module is renamed (1.35:1). Now an outline with theme text, and the HC rule uses `:global(body.high-contrast)`. Other `body.high-contrast` rules in `ActionSettings.module.css` and `StepsSettings.module.css` (switch sliders) have the same dead-selector bug; left alone because turning them on changes the switch look.
- **Pastel `--color-gray-bold` darkened** from 138,127,109 (3.78:1) to 117,108,93 (4.97:1). It is used for hints across the app, so Pastel hints elsewhere get darker too.
- **Language tab**: native names used `--color-gray-medium` (3.72 Retro, 2.03 Pastel), now `--color-gray-bold`. The "Hello!/¡Hola!" icons were 1.35–3.11 in HC and Pastel, now `--color-text`.

### Group H: micro-animations

Rules: plays once per tap, under 600 ms, never loops. Off with Reduce motion, the new "Little animations" switch (More → Motion, default on) or the device's reduced-motion setting. Script `groupH.js`: checks the running CSS animations right after each tap. Mid-animation frames: `notes/screenshots-display/25-*.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.H1 | Button | Pressed: the plunger dips; Released: it pops up with a bounce; the arrow nudges | pass (sim) | 350 / 450 ms |
| 13.H2 | Wait (TimeDash) | Dots fill in one by one on first view; + pops a dot in; − shrinks one away | pass (sim) | Fill ≤ 560 ms in all. The removed dot is drawn while it shrinks, then goes. Number display (over 10 s) does not animate |
| 13.H3 | Wait (auto-wait box) | Same, when the box opens | pass (sim) | |
| 13.H4 | Color sensor | Rainbow `hue-rotate` sweep on the eye, settling on the chosen color; "?" dims and blinks once | pass (sim) | The eye shows the live reading, so the sweep is a layer in the chosen color that fades back to the reading |
| 13.H5 | Hub light | Rainbow sweep, then the color glows on; Off fades the old color | pass (sim) | Rainbow made from theme tokens (error, warning, success, info, primary) and hue-rotate. Dashboard picture only; the Code Track picture does not animate |
| 13.H6 | Speed | The face spins at the chosen speed, then coasts to a stop | pass (sim) | Turn = what the speed covers in 560 ms (slow 67°, medium 101°, fast 202°), eased out |
| 13.H7 | Clockwise / Counterclockwise | Short spin in that direction | pass (sim) | Same spin, signed by direction. Turning a level off does not spin |
| 13.H8 | Dashboards no longer spin nonstop | Speed, Clockwise, Counterclockwise faces rest until tapped | pass (sim) | **Behavior change:** these faces used to spin forever ("never loops"). The Code Track motor blocks still spin nonstop: not changed, see 13.H14 |
| 13.H9 | Position | Tap or arrow key swings the face with a slight overshoot; the wiggle is kept | pass (sim) | Dragging follows the finger without overshoot |
| 13.H10 | Stop | No animation | pass | |
| 13.H11 | Off switches | Nothing plays with Little animations off, Reduce motion on, or device reduced motion | pass: 75/75 + 4 auto-wait | Position falls back to its plain turn with Little animations off, and to no turn with Reduce motion |
| 13.H12 | More → Little animations | Switch, on by default; saved; "Off while Reduce motion is on." | pass (sim) | `littleAnimations` in settings, `data-little-animations` on body. Screenshot `25-more-little-animations.png` |
| 13.H13 | Jest, build, colors, regressions | Tests pass; no new warnings; no hardcoded colors; groupE/F/G | pass | groupE 41/41, groupF 36/36, groupG 96/96. Jest 118/118 (new `usePlayOnce.test.js`); build 72 warning lines (one fewer); none added |
| 13.H14 | Code Track snap on save | The block snaps in when the step is saved | decided 2026-12-16: dropped for now | Built (380 ms snap when the step in view changes in place), but the only save today is NEXT, which moves to the next step, so the snap is never seen. Options: snap the saved step's tile in the Run Menu, or show the saved block in the Code Track for a moment before moving on. **Decision:** dropped for now. The snap code stays on the branch but never plays; remove or reuse later. |
| 13.H15 | Feel on a tablet | Timing and size feel right for students | open: design check | Sim only; please try on the classroom tablets |

### Group I: border thickness fix and Reset all settings

Script `groupI.js` (56/56). Screenshots `notes/screenshots-display/26-*.png`.

| # | Check | Expected | Result | Notes |
|---|---|---|---|---|
| 13.I1 | Border choices in order | Thin < Medium < Thick < Extra in Retro, Antique and Modern, at 1024 and 1280, HC off and on | pass: 12/12 | Choices now save 2/4/6/8 (Thin was 0.5, which matched no CSS rule). Standard / thick / extra widths at 1024: 1/2/3/5, 2/3/5/7, 3/5/7/10 px; at 1280: 1/3/5/7, 3/5/7/10, 5/7/10/14 px |
| 13.I2 | Hairline (`--border-width-thin`) | Never thinner at a thicker choice | pass, with a note | Now set by each choice. At 1024 it is 1px for Thin, Medium and Thick (Chrome rounds borders down to whole pixels), 2px for Extra |
| 13.I3 | Old saved Thin (0.5) | Loads as Thin (2); missing or odd values load as Medium (4) | pass (sim + jest) | `normalizeBorderThickness` on load and in the setter |
| 13.I4 | Theme tab buttons | Each saves 2/4/6/8 and shows as pressed | pass (sim) | `26-border-extra-thick.png` |
| 13.I5 | More → Reset all settings | Button at the bottom; confirm dialog "This puts every setting back to the defaults. Reading level: Intermediate."; Cancel focused first; Cancel and Escape change nothing | pass (sim) | `26-reset-button.png`, `26-reset-confirm.png`. Dialog uses the UnsavedChangesModal styles |
| 13.I6 | Reset | Every setting back to its default; Settings stays open; status line "Settings are back to the defaults." | pass (sim + jest) | Covers `autoWaitDefault`, `littleAnimations`, border 4, theme, HC, reading level. Custom colors now share one default with first load (reset used a different set) |
| 13.I7 | Reading tab after reset | Intermediate, no "(custom)" | pass (sim + jest) | `displayOptions` = Intermediate preset. `26-reading-after-reset.png` |
| 13.I8 | Code steps kept | A programmed step and the step count survive the reset | pass (sim + jest) | Change: reset no longer sets the step count back to 3. App trims steps to the count, so it would have deleted programmed steps |
| 13.I9 | Clicks in a dialog opened from Settings | Settings stays open | pass (sim) | Bug found while testing: the Settings click-outside handler closed Settings on any click in the Portal dialog. Clicks in `#portal-root` are now ignored |
| 13.I10 | Jest, build, colors, regressions | Tests pass; no new warnings; no hardcoded colors; groupE/F/G/H | pass | Jest 125/125 (new `CustomizationContext.test.js`, 7 tests); build 72 warning lines; groupE 41/41, F 36/36, G 96/96, H 79/79. groupG caught the reset button's orange text at 1.59:1 on Antique; text now uses `--panel-text`, orange stays on the border. The only hex in the diff is the existing custom-color data defaults, moved to one const |

## Anything else noticed

- **Large text mode: all spacing tokens are invalid.** `body.large-text` defines `--spacing-*` as `calc(… * var(--spacing-scale-factor))`, and `--spacing-scale-factor` is never defined (`--font-scale-factor` is defined only under the dyslexia font; `tokens.css` notes large text is unfinished). So every gap and padding collapses in large text. Since Group C, the Clockwise and Counterclockwise bars are flat there (24 px each): their heights use `--spacing-5`. Defining `--spacing-scale-factor: var(--scale-factor)` brings spacing back, but large-text spacing is about double, so the bars become 78–250 px tall. Left for when large text is finished.

- ~~Inactive (dashed) STOP bars use `--color-gray-medium` text on the background: 3.72:1 Retro, 2.32:1 Modern, 2.03:1 Pastel.~~ Resolved in Group B (13.B4): the off bar now uses `--color-gray-extreme` on `--color-gray-subtle`.
- Test of a color step adds beeps before and after the wait; Play does not. Probably intended (signals the test started and finished).
