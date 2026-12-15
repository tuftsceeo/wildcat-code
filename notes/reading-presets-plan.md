# Plan: reading levels as presets for the word and label settings

Status: approved by the design lead; built in Group E of `notes/design-review-plan.md`. No code yet.

## Goal

All the settings that hide or simplify words on Action and Sense steps move to the **Reading** tab. Choosing one of the 5 reading levels applies a preset that sets all of them. The preset overwrites custom choices, with a warning first. The teacher can then adjust single settings.

## Always shown at every level (no setting)

- PORT with the port letter
- PRESSED / RELEASED (Button)
- STOP / KEEP GOING (Stop)
- Step names: ACTION, SENSE, SPEED, CLOCKWISE, COUNTERCLOCKWISE, STOP, POSITION, LIGHTS, WAIT, BUTTON, COLOR
- The reset (undo) mark on a changed motor in Clockwise, Counterclockwise and Position (feedback item 7)

## Preset table (proposed)

| Sub-setting (moves to the Reading tab) | Icon | Beginner | Intermediate | Advanced | Complex |
|---|---|---|---|---|---|
| Wait: seconds shown as (`time.display`) | dots + 3 | dots + 3 | 3 seconds | 3 seconds | 3 seconds |
| Position: angle (`position.angle`) | hidden (dial + clock hand only) | hidden | ¼ fraction | ¼ fraction | +90° degrees |
| Position: "Turn the dial" / "No change" (`position.statusText`) | off | on | on | on | on |
| Hub light: color name + "Light Color" heading (`lights.labels`) | off | on | on | on | on |
| Color sensor: color names + "WAIT FOR COLOR" heading (`color.names`) | off | on | on | on | on |
| Code Track captions: WAIT FOR, TO, HUB LIGHT (`labels.captions`) | off | on | on | on | on |
| Port names (`labels.portNames`) | PORT A | PORT A | PORT A | MOTOR A | MOTOR A |
| Read each step aloud (`readAloud`, automatic; the Voice tab can override) | on | off | off | off | off |
| Description panel (already follows the level) | icons only | simple words + icons | sentences + icons | text only | complex text |

## Not in the presets (stay in the Actions / Sense tabs)

These are math or motor-control complexity, not words:
- Longest wait (`time.max`): 10 / 60 seconds
- Dial steps (`position.steps`): quarter / eighth turns

## Removed settings

- `button.words` and `stop.words` (feedback items 2–3)
- `position.leaveOut`: the reset mark is always shown (item 7)

## How choosing a level works

1. Tap a level: its preset sets every sub-setting in the table.
2. If any sub-setting differs from the current level's preset, warn first: "Beginner will replace 3 custom choices. Change / Cancel."
3. Changing a sub-setting afterward marks the level "Beginner (custom)". Tapping the level again resets it (with the same warning).
4. The Code Track and dashboards update right away.

## Open questions

- Beginner wait: dots + number, or a new combined "dots + 3 seconds" mode?
- Advanced and Complex say "no icons": should the dashboards and Code Track drop pictures, or only the description panel?
- Longest wait and dial steps: keep them out of the presets, or include them?
