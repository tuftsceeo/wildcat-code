# Design council review: ORBIT display options (steps 1–4)

Reviewed 2026-12-15 against branch `features-display-options` (`84da49c`) and the screenshots in `notes/screenshots-display/`.

**Population lens.** Special education students across a wide range:
- **Executive functioning:** holding a sequence in mind, starting, switching, checking work.
- **Reading:** from pre-readers to fluent readers, plus dyslexia.
- **Supported abstraction:** moving from concrete (the real motor) to pictures to symbols (¼, 90°, "A").

General-population app conventions (dense settings, text-first labels, hover reveals, "discoverable" hidden features) are treated as suspect here, not as defaults.

---

## Verdict in one paragraph

The direction is right. "Less by default, add words and numbers when ready" matches how special education scaffolds, and screen readers keep the full meaning. The biggest gap is **coherence for the adult who configures it**. The options form a clear concrete → picture → symbol ladder, but they are spread over three tabs (Actions, Sense, More) and named per control, not per learner. A teacher has to assemble a student's level from about 12 switches. The second gap is that **with text hidden, sound and size have not taken over the job text was doing**. The current-step picture sits small in a large empty panel, and the speaker button is the same size as before.

## Scores

| Lens | Score | One line |
|---|---|---|
| Ive: material truth | 4 | The screen is honest about the physical robot: bare port letters match the hub, droplets use LEGO colors, and the dial is the motor. |
| Rams: restraint | 4 on the student screen, 2 in settings | The student screen sheds text well. Settings carry 8 tabs of tiny text for the teacher. |
| Hadid: movement | 3 | The step-to-step flow works, but the current step is not the "room" it should be: small picture, big void. |
| Ingels: delight | 2 | Delight is mostly absent, which is partly right for this group (sensory load). There is one obvious, functional opportunity (the timer dots). |
| Norman: teaches itself | 3 | Strong where pictures map to the robot. Weaker where hidden text removes the only cue (button pictures, Speed sign, green meaning many things). |

---

## 1. Ive: material truth

**What this is made of:** a screen whose only job is to stand in for a physical robot on the table. The honest design keeps pointing at the object.

- **Keep:** the bare port letter (`PortLabel`, 1.6em bold). It is the same symbol printed on the hub, so the student matches shape to shape, with no reading needed. This is the strongest step-4 decision.
- **Go further:** draw the letter as a **port chip**, a small rounded square like the hub's port marking, rather than a floating letter. A letter alone reads as "text". A chip reads as "the place on the robot". This also lets a non-reader tell "A" the port apart from "A" in a word.
- **Keep:** fractions sit under the dial, not instead of it. The dial *is* the motor, and ¼ is a label on it.
- **Watch:** Pastel's softness is a material choice ("paper, calm"). The STOP fix (black on pink) is correct for legibility but makes it the one hard-edged element in a soft theme. Since STOP should be the one unmistakable thing, that is fine.

## 2. Rams: honest restraint

**Subtraction test on the student screen: passes.** In "Less", nothing visible is decoration. Every remaining mark is a picture of something the robot will do.

**Subtraction test on the teacher's settings: fails.** The display options alone add:
- Actions tab: position angle, dial steps, status words, ✕, stop words, light labels;
- Sense tab: three sensors, seconds display, longest wait, button words, color names, auto-wait;
- More tab: port names, captions, three color merges.

Each control is individually honest. Together they ask a busy teacher to plan a learner profile one switch at a time, in small help text on a 1024 screen.

**Recommendation R1 (highest value): student profiles.** Add one choice at the top of Settings that sets all display options at once. Every switch stays available underneath as "Adjust".

| Profile | Who it's for | What it sets |
|---|---|---|
| **Pictures** (default) | Pre-readers; early number sense | Angle hidden, dots for time, bare port letters, no captions, no words |
| **Pictures + numbers** | Counting and number symbols, little reading | Fractions, number for time, bare letters, no captions |
| **Words** | Emerging readers | Fractions, words for time, full port names, captions, stop/button/color words |
| **Full** | Fluent readers, older students | Degrees, 60 s waits, full names, captions, all words |

These four rows map directly onto the concrete → representational → abstract (CRA) sequence special educators already use for math. Naming the ladder lets a teacher move a student up one rung without re-learning the panel. Most IEP goals are written as "moves from X to Y", so the profile name can go straight into a goal.

**R2: one reading dial, not two.** The description panel has its own reading level (icon_only … text_only), separate from the display options. A student on "Pictures" can still get a full sentence at the bottom of the screen. Tie the description's default reading level to the profile, and keep a separate override.

## 3. Hadid: movement through space

**The room that matters is the middle panel**, the current step. In the screenshots it holds a ~60 px dial and a tiny "A ¼ ↻" inside a panel several hundred pixels tall. With words hidden, the picture is the whole message, and it is small.

- **R3: scale the current step to the room.** When text is hidden, draw the middle block at roughly 2–3× its current size. This is the screen a student checks to ask "what does this step do?", and it needs to be readable from arm's length, with a robot in their hands.
- **Thresholds, not jumps.** Moving to the next step, Play, and the end of a run are the transitions students with EF needs most often get lost at. Today a save jumps to the next step and the middle panel can show "No instruction configured" (seen in the 7.21 screenshot). That is text, it is abstract, and it reads as an error.
  - **R4:** replace that empty state with the **next step's slot shown as a dashed outline of a block** with a "+" or "choose" picture. Then the threshold says "this room is empty; fill it", not "nothing configured".
- **The run is a journey.** During Play, show **Now / Next**: the current step large and the next step smaller beside it. "First–then" boards are one of the most common supports in special education. The Run Menu highlight does this partly, but it sits in a side column students aren't looking at while watching the robot.

## 4. Ingels: playful function

Delight here must also be **regulation-safe**: predictable, optional, calm, and silent unless sound is on. No surprises, which is the opposite of the general-population "easter egg".

- **R5: the ten-frame that empties.** Wait already shows dots in rows of 5 up to 10, which is a ten-frame (well chosen: it is the standard early-math manipulative). During Test and Play, **turn off one dot per second**. One element then does four jobs:
  - it shows the quantity;
  - it shows time passing, which supports students who struggle to wait;
  - it shows when the wait ends;
  - it supports one-to-one counting.

  Under reduce motion, dots switch off with no animation. This is the "ski slope on the power plant" for this app.
- **Auto-wait is already dual-purpose:** it paces the robot *and* makes cause and effect visible ("I see each thing happen"). Show the pause in the Run Menu as a small dot or hourglass between steps, so the student can see why the robot paused.
- **Names shape the experience.** Settings labels like "Show the angle: Hidden / Fractions / Degrees" are clear to adults. If profiles exist (R1), name them by **what the student sees**, not by ability. "Pictures / Numbers / Words" avoids labeling a child "beginner" on a screen they may also see.

## 5. Norman: does it teach itself?

Strong where the picture maps to the robot: the dial, droplets, hub light colors, port letters, and the ✕ for "leave out".

Weaker where hidden text was the only cue:
- **Button step (words hidden):** the dash shows a yellow slider and two hub pictures. Without "Pressed"/"Released", which picture is chosen, and does the student tap the picture or the slider? **R6:** make the two pictures the only control: tap a picture to choose it, with a thick selected outline. Remove or hide the slider when words are off. One control, one meaning.
- **Speed direction sign:** still unconfirmed on a robot (check 8.13). A picture that turns the wrong way teaches the wrong thing, which is worse than no picture for a student building a mental model. Confirm it before classroom use.
- **Color means too many things.** Green is the selected mode, the selected tab, "Edit step", the clockwise arrow and the success check. Red is Stop, the Red color choice and the error buttons. For students who rely on color as a primary cue, **R7:** use the system's "selected" color for selection only. Give Edit Step a neutral or info color, so green on the step screen means "this is chosen".
- **The "?" conflict** (from the paper review): "?" means "not set yet" in the step list and is a color-sensor identity on paper. Pick one meaning before students see both.
- **Sound is the text when text is hidden.** The speaker in the description panel is the only way a non-reader hears what a step does. **R8:** in the Pictures profile, enlarge the speaker, and offer "read each step aloud when selected" as a switch (off by default, for shared rooms).

## Tensions, named

| Tension | Resolution |
|---|---|
| **Rams vs Norman:** remove words, but words teach | Words go away on screen but stay in sound (R8) and aria labels, and come back one rung at a time (R1). |
| **Ingels vs sensory needs:** delight vs predictability | Delight only where it carries information (R5), never random, and always respecting reduce motion and sound settings. |
| **Hadid vs Rams:** a big room vs no excess | Make the *one* current block big (R3) and keep everything else quiet. |
| **Ive vs teacher workload:** honest per-control options vs a fast setup | Profiles on top, honest controls underneath (R1). |

## Recommendations, ranked

| # | Change | Why for this population | Size |
|---|---|---|---|
| R1 | Student profiles (Pictures / Numbers / Words / Full) over existing switches | One decision for the teacher; maps to CRA and IEP goals | Medium (settings only; options already exist) |
| R3 | Scale the current step block when text is hidden | The picture carries the whole meaning | Small–medium (CSS) |
| R5 | Timer dots switch off one per second during a run | Visible waiting, counting, ending | Small–medium |
| R6 | Button step: pictures are the control | Removes a two-control ambiguity once words are hidden | Small |
| R4 | Friendly empty next step, plus Now / Next during Play | Reduces "where am I?" moments (EF) | Medium |
| R8 | Larger speaker; optional read-aloud on select | Sound replaces hidden text | Small–medium |
| R2 | Description reading level follows the profile | Avoids full sentences in Pictures mode | Small |
| R7 | Green only for "selected" | Color as a reliable cue | Small, but touches the theme |

**Not recommended:** hover reveals, tooltips as the only label, or settings that appear only after exploration. These are general-population patterns, and they fail students who don't explore or don't use a mouse.

## Questions for the teacher

1. Do students set up their own steps, or does an adult preset them? This changes whether profiles live in teacher-only settings or in a student-facing switch.
2. Is read-aloud acceptable in your rooms, or are headphones rare?
3. Should profile names avoid any ranking (Pictures / Numbers / Words) even in teacher-only settings?

---

## Teacher decisions (2026-12-15)

Replies to the review, numbered as in the follow-up list. Mockups for the items marked "options" are in `options-mockups.png` (code like 3a, 4b).

| # | Topic | Decision | Status |
|---|---|---|---|
| — | Delight | Important for attention: micro-animations, rewards, funny sounds, each with an off switch. | To plan |
| — | Settings home | Teacher-facing, saved per student device. Labels and display options move under the **Reading** tab. | To plan |
| 1 | Bigger current step | Yes. Hide words only at the **Icon only** level. Settings get a small map or icon showing which part of the app they change (the middle panel is the **Code Track**). | Options 1a/1b |
| 2 | Wait dots | Keep the number with the dots. Key labels (ACTION, SENSE, MOTOR, WAIT …) never disappear fully; there is no "all words off" mode, only simpler words. | **Done:** dots + number |
| 2 | High-contrast Position ring | The white track ring competed with the blue arc. | **Done:** track is thin in high contrast |
| 3 | Button pictures as the control | Yes. How to show they can be tapped? | Options 3a–3c |
| 4 | Empty Code Track | Show simple words + icon options. | Options 4a–4c |
| 5 | Now / Next during Play | PLAY and NEXT are good, short sight words. | Option 5a |
| 6 | Sound carries the words | Yes, show it. | Options 6a/6b |
| 7 | Presets | The 5 reading levels **are** the bulk presets. | To plan |
| 8 | Green | Keep: editing is a subset of selected, so green is right. | No change |
| 9 | Port chip | Yes; PORT is a sight word to keep. | Options 9a–9c |
| 10 | Auto-wait in the Run Menu | Indented sub-step. Tapping it opens Wait to adjust; NEXT skips it. | Option 10a |
| 11 | Preset names | Keep the 5 levels as they are. Intermediate and Advanced may share many settings. | To plan |
| 12 | "?" meaning | Not a conflict: the color sensor's "?" means "sees nothing", which is a real setting. A blank step is a different thing. | No change |
| 14 | STOP | Real-world standard: red with white text in every theme and contrast level. | **Done:** fixed `--color-stop-sign` |
| 15 | `--transition-normal` | Define it. | **Done** (0 ms under reduce motion) |
| 16 | `InstructionDisplay.jsx` | Delete. | **Done** |
| 17 | Paper view | A separate mode or version, possibly a preset some day. Document only; do not build until asked. | Documented |
| 18 | Read-aloud | Students have headphones as needed. | Informs 6b |

### Noted during the work
- **High contrast, Modern theme:** the high-contrast blue (53,177,255) on white is about 2.3:1. It comes from the high-contrast palette; not changed.
- **Pastel teal** (dots, number, selected text) is low contrast on cream. This is the known Pastel issue, not changed.
