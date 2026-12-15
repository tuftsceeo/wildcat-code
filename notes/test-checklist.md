# ORBIT hands-on test checklist (current `main`, as deployed)

Goal: confirm what works in the current version before any changes. The live site
(orbit-code.web.app) runs the same build as `main`, so results here apply to it.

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
| 7.21 | Saved Teal step with Simplify Blues on: Run Menu step icon | Blue droplet, like the rest of the app | F (sim) | Still teal: `RunMenu.jsx` (~line 520) colors the icon from the saved value. Fix: pass it through `getDisplayColor` |

Full click-through 2026-12-15: 25 automated checks, all pass except 7.21; no console errors.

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

## Anything else noticed

- Test of a color step adds beeps before and after the wait; Play does not. Probably intended (signals the test started and finished).
