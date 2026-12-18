# Design brief: settings-driven features in the current ORBIT UI

Prompt for a design-focused agent. Written 2026-12-14.

---

You are designing UI changes for ORBIT App (formerly WildCat Code), a robot
programming app for students, many of them autistic, who program a LEGO SPIKE
hub one step at a time. The app is in `wildcatweb/` (React, CSS modules). Run
`npm start` there and open `http://localhost:3000/?simulate` to use a simulated
hub.

Design for the current UI. The paperlike redesign is future work and out of
scope. Layout, interaction and visual choices are yours: propose what works
best for students, and explain your reasoning.

Background: `notes/feature-requests.md` (the feature list and decisions) and
`AGENTS.md` (styling uses the theme variables in `wildcatweb/src/themes/tokens.css`,
so designs must hold up in every theme and accessibility mode).

## Principles from our discussion

- The simplest behavior is the default. Today's behavior stays available as a
  setting, and new variations are settings a teacher turns on.
- Settings are ordinary Settings tabs (not hidden) and are saved in the browser.
- Turning an option off doesn't change saved programs: steps that use it still
  show and run; it just can't be picked for new steps.

## Feature requests

**Action options (#36, #37, #38)**
- Objective: teachers choose which motor and light actions students see: Speed
  (today's step), Clockwise, Counterclockwise, Stop, Motor position, Hub lights.
- Likely touched: Settings (`features/settings/components/CustomizationPage.jsx`,
  a new tab), the step type picker (`commandPanel/components/SubtypeSelector.jsx`,
  `CONTROL_TYPES` in `CommandPanel.jsx`), motor dashboards and instruction blocks
  (`commandPanel/dashboards/motor/`), a new hub-light dashboard.
- Notes: at least one option must stay on. Clockwise and Counterclockwise each
  require Stop. With Clockwise/Counterclockwise the student picks only a speed;
  Stop picks which motors are affected. Most students find motor position
  simplest, so it is the intended default if it works well (fallback default:
  Clockwise + Stop). How position is set up at the start of a run is still
  open; a student may expect a second run to repeat the same motion.

**Simplify colors (#33)**
- Objective: fewer color choices for students who don't need fine distinctions.
- Likely touched: the color sensor dashboard and instruction block
  (`commandPanel/dashboards/colorSensor/`), the More settings tab.
- Notes: on by default. Blue covers Blue, Light Blue and Teal; red covers pink;
  yellow covers orange. The robot still senses every color and treats any in a
  group as that group.

**Undo (#39)**
- Objective: let students undo recent program changes.
- Likely touched: the main app chrome (`App.js`), wherever program edits are made.
- Notes: a setting with Off (default), Undo, or Undo + redo. Around the last 5
  changes is enough.

**Action/Sense icons (#34)**
- Objective: icons on the ACTION and SENSE mode buttons.
- Likely touched: `commandPanel/components/TypeSelector.jsx`.
- Notes: no setting; just add them.

**End-of-run behavior**
- Objective: let teachers choose what motors do when a program ends.
- Likely touched: the Steps settings tab (`settings/components/StepsSettings.jsx`).
- Notes: stay where they are (default), return to the starting angle, or return
  to 0. Possibly later: a Stop-step dashboard with "repeat all X times" or
  "repeat until (sense)", also turned on in settings.

## Deliverable

Design only; no app code changes. Put your design write-up and mockups in
`notes/designs/`, and list any open questions.
