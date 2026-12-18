# Design council review: paper mode walkthrough (2026-12-18)

Led by Norman's questions, as Jenn asked: can a student or teacher tell what to do, what is happening,
and what went wrong, without being told? Evidence: a walkthrough in Chrome with the real hub, the
screenshots in this folder, and a check of every setting. Branch `paper_mode` at `60bb9b2`.
No app code was changed. Scores and recommendations are Claude's reading through the five lenses,
not user testing with students. Quotes are Jenn's.

**Population:** special education students: pre-readers to readers, with a wide range of needs in
starting, waiting, switching and checking work.

## In short

The board is honest and calm: the cards look like the real paper cards, and dragging works. What is
missing is feedback. The board does not say where to begin, that the robot is running, that it is
waiting for something, or why a card was refused. Most of the Settings menu also changes nothing on
the board. Jenn's idea of making Paper a theme, with its own short list of settings, fixes that last one.

| Lens | Score (1-5) | Why |
|---|---|---|
| Ive: true to its material | 4 | Looks and behaves like paper cards. The regular app's Settings window and Connect pop-up break the spell |
| Rams: nothing extra | 4 for the board, 1 for Settings | The board is bare in a good way. Most settings do nothing here |
| Hadid: moving through it | 2 | No way in or out except the web address. Starting, running, waiting and finishing look almost the same |
| Ingels: delight | 2 | The animals are charming, but nothing happens when a program finishes |
| Norman: teaches itself | 2 | Good drag outlines; weak on where to start, what is running, and what went wrong |

## Norman: the evidence

| What we saw | Why it matters | Screenshot |
|---|---|---|
| Five pale, empty steps and no hint where to begin | Starting is the hard part for many of these students | `01` |
| Go looks ready on an empty board, does nothing and says nothing | A student learns that Go is broken | `02` |
| Tapping a card does nothing; only dragging works | Tapping is the first thing many students try | `03` |
| Dragging Forward outlines every empty step | Works well; keep it | `04` |
| Dragging Fast outlines only the small speed spot | Right idea, easy to miss | `05` |
| A refused card goes back with no reason shown | The student can't tell a mistake from a glitch | `07` |
| While running or waiting, only a faint shadow, checks and a faded Go | "a kid would get stuck and i think a teacher would too" | `14`, `15`, `16` |
| The clockwise card turned one motor counterclockwise | "this is a huge issue": the picture and the robot disagree | none |
| Forward with no Timer after it does nothing you can see | The program ends at once and the motors stop | none |
| Forward's dashed speed spot looks unfinished, but it runs at medium | The empty spot has a hidden meaning | `04` |
| One tap on the Bluetooth icon disconnects the robot | An easy slip that stops the lesson | `09` |
| The Connect pop-up covers the board; Escape does not close it | The student can't plan a program while the robot is off | `10` |

Screenshots `14` to `16` are with Windows' reduced motion on, as on Jenn's computer. `17` has movement on.

## Norman: settings in paper mode

**These change the board or the program:** number of steps, undo choices, OpenDyslexic font, high contrast
(subtle: darker outlines), hiding card types, Component icons, Paper+Color for direction cards, and
Simplify colors (changes the program, not the board).

**These do nothing on the board:** Retro, Antique, Modern; custom colors; all five reading levels and every
word option; voice choice, voice volume and read aloud; fun sounds and the sound choices; Spanish; motors at the end of the
program; sequential steps; command labels; the Action and Sense choices; wait after each action.

**These only partly work:**
- **Border thickness** changes the empty step boxes, not the cards.
- **Paper+Color** can be chosen for Speed, Color, Button, Time and Controls, but nothing changes.
- **Removing steps** warns that the code "will be deleted", but the card comes back when the steps do.

A setting that does nothing teaches a teacher not to trust any of them.

## The other four lenses

- **Ive:** keep the paper look whole. The Settings window and Connect pop-up should belong to the same paper
  world. The rabbit fills its card while the snail is tiny, so the three speeds don't look like one set.
- **Rams:** keep the empty space. Remove every setting that does nothing. Make the empty steps easier to see
  instead of adding instructions.
- **Hadid:** give the app a front door (Jenn's welcome screen) and give a run clear stages: ready, running,
  your turn, done. On a 10-step board the trays follow the scroll, which works, but Go ends up off the first screen.
- **Ingels:** Jenn likes the fun sounds and the slow talking in the regular app. A finish sound, with an off
  switch, would give paper mode an ending. Let the "your turn" sign do two jobs: say the robot is waiting, and say what to do.

## Where they disagree

| Tension | Suggested answer |
|---|---|
| Rams wants a bare board; Norman wants more signs | Show signs only when something is happening, and nothing when it is quiet |
| Ive wants pure paper; Norman wants screen feedback | Use paper-like marks: a thick outline, a hand, a tag |
| Ingels wants sound; some students need quiet | Sounds have an off switch, and never carry the only message |
| Rams would cut the description; Jenn sees teachers who want it | Put it underneath the paper, off by default |

## Recommendations, in order

| # | Change | Whose idea | Size |
|---|---|---|---|
| 1 | Make the motor follow the arrow on the card. Flip one side only for a drive base, as a setting. A port picker on the card could come with it | Jenn raised it; the setting is Claude's suggestion, the port picker is Jenn's | Medium |
| 2 | A clear sign for running and for "your turn" that does not rely on movement: thick green outline, a hand when the robot waits for the student, and Go turning into a Running bar | Claude's pick (option C); Jenn has not chosen | Medium |
| 3 | Paper as a theme that keeps, adjusts or hides settings (list below), so it has a way in and out | Jenn | Medium to large |
| 4 | A pause after a motor card that has no Timer or sensor card after it | Claude | Small |
| 5 | Ask before disconnecting, and let the Connect pop-up be closed | Claude | Small |
| 6 | Go on an empty board points to step 1; a refused card shows why | Claude | Small |
| 7 | Welcome screen to choose Paper or the regular app | Jenn | Medium |
| 8 | Step description and read aloud underneath the paper, off by default | Jenn | Medium |
| 9 | A small dashed "Reset motors" tag hanging below Stop, like an addendum, when the motors will go back at the end | Jenn | Small in the regular app; paper needs the reset itself first |

## Paper theme: keep, adjust, hide

A starting list for Jenn to change.

| Keep | Adjust | Hide, or make work |
|---|---|---|
| Theme tab (the way out of Paper) | Step description, read aloud, voice and volume: underneath the paper, off by default | Reading levels and word options, until the description exists |
| Number of steps | Border thickness: include the cards | Action and Sense choices (Cards > Hide does this job) |
| Undo choices | High contrast: make the change stronger | Sequential steps, command labels |
| Hide cards, Component icons | Card pictures: offer only the ones that exist | Motors at the end, wait after each action |
| OpenDyslexic font, reduce motion | Fun sounds: a finish sound, if wanted | Custom colors |
| Simplify colors (but keep Pink and Red apart) | | Spanish, until it has something to change |
