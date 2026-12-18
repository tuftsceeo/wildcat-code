# ORBIT app: local hardware test, 2026-12-18

Branch `paper_mode` at `60bb9b2`, http://localhost:3000 in Jenn's Chrome, driven with Claude in Chrome.
Pass/fail is Jenn's call for every row. **P** = pass, **F** = fail, **skip** = not run. Blank = not run.
Numbers in brackets are rows in `notes/test-checklist.md`.

| Hub firmware | Chrome version | Computer | Motors used |
|---|---|---|---|
| SPIKE 3 (exact version not given) | 159.0.8154.108 | Windows 11 | A: large; B: the other of "one of each" (medium), to confirm |

## Core features (regular app)

| # | In the app | Check on the hub | P/F | Notes |
|---|---|---|---|---|
| 1 | Connect from the pop-up (1.2) | Hub connected; Bluetooth icon shows connected | P | No console errors |
| 2 | Unplug motor A, plug it back (1.3) | Panels show A missing, then back | P | Panel A disappeared, B stayed; A came back |
| 3 | Hub off, disconnect pop-up, hub on, reconnect without reloading (1.4, 1.5) | Hub reconnects | P | Pop-up opens about 2 s after the disconnect; no console errors |
| 4 | Step 1: Speed, motor A, middle bar; Test (3.1) | Motor A runs briefly | P | Right-hand turtle bar; app says "counterclockwise", sent `motor.run(port.A, -660)`. Direction not observed (see 14). No console errors |
| 5 | Step 2: Wait 3 s; Test (3.2) | Beeps once a second, 3 times | P | Wait works; tic-toc runs into the tones, see the issue below. No console errors |
| 6 | Step 3: Button, port C, pressed; Test (3.3) | Test ends only after the press | P | App still showed it running 3 s in, before the press. No console errors |
| 7 | Step 4: Color, port D, Red; Play (4.1) | Steps run in order; ends after red is shown | P | Beeps hard to hear over the motor; Jenn: fine, sounds are low priority |
| 8 | Play again, Stop during step 1 (4.2) | Motor stops; highlight clears | | |
| 9 | Full run to the Stop step (4.3) | All motors stop at the end | | |
| 10 | Step 4 to Teal, Play; then Unknown, Play (4.5, 4.6) | Teal: ends only on teal. Unknown: ends with nothing in front | | |
| 11 | Play 3 times in a row (4.7) | Each run starts cleanly | | |
| 12 | Drag step 2 above step 1 (2.7) | Order changes; Stop stays last | | |
| 13 | Speaker button on a step (5.4) | Description is read aloud | | |

## December additions (regular app)

| # | In the app | Check on the hub | P/F | Notes |
|---|---|---|---|---|
| 14 | Clockwise on A, medium, Test; Counterclockwise on A, Test (8.13) | Motor turns the way each step says | | |
| 15 | Lights Red, Test; Off, Test (8.14) | Power button light turns red, then dark | | |
| 16 | Speed A and B, Wait 2, Stop with A on and B off, Wait 2; Play (8.15, 13.B10) | A stops; B keeps going | | |
| 17 | Position A to +90°, Test; +180°, Test (9.13, 9.15) | Stops at the mark by the shortest way; +180° is opposite 0 | | |
| 18 | Position A and B to +90°, then Wait; Play (9.14) | Both move together; Wait starts after both arrive | | |
| 19 | When the Program Ends: Stay, Start, 0; Play each (9.16) | Stay: nothing. Start: motors return. 0: go to the 0 mark | | |
| 20 | Clockwise A medium with B reset; Position A +90°, then reset (13.C12) | A turns at medium; B doesn't move | | |
| 21 | Pacing on; Play two actions; delete the pause after step 1, Play, Test step 1 (10.35, 13.F14) | Pauses run (default 2 s); none after step 1 | | |
| 22 | Simplify blues on; Color step Blue; Play (7.7) | Teal or light blue also ends the wait | | |
| 23 | Icon only, Play Wait 3 + Clockwise A; Complex, Play (13.E16) | Both runs the same | | |
| 24 | Fun sounds on; Play to the end (12.10, 12.14) | Short finish tune; not too loud | | |

## Paper mode (`?paper`)

| # | In the app | Check on the hub | P/F | Notes |
|---|---|---|---|---|
| 25 | Forward card in step 1, medium; Go, robot on the floor (known issue 2.1) | Robot drives forward | P, with note | Run as Forward + Timer 3: both loose motors turned, in opposite directions. Forward alone did nothing visible. Driving forward on a drive base NOT tested. See notes below |
| 26 | Backward, Stop motor, Timer 2, Button, Color red; Go, then Stop partway on a second run | Runs in order; Stop halts it | P (run 1: "Pass"; run 2, Stop: "i think so, it didn't wait for 8") | Card order used: Backward, Timer 2, Stop motor, Press, Red (timer moved before Stop so the motors have time to turn). Code matched the cards. For run 2 the timer was 8 s and Stop was pressed about 2-3 s in; the app showed stopped at once. Waiting was not clear on screen, see notes below |
| 27 | Large or Small motor on a port; Forward; Go (known issue 2.2) | That motor moves | P | Large motor on A, in the step 25 and 26 runs. Small motor not tested. Students use medium and large motors (Jenn) |
| 28 | Tablet, if handy: 10-step board, scroll by touch, drag a card (3.5) | Tray follows; card drops in place | Skipped | No tablet for this test |

## Console errors and other observations

- **Wait step, Test button (step 5):** Jenn reports the wait worked, but the tic-toc played over the tones: "I heard the first tone, then tic, then toc".
  Likely cause, from reading the code (not proven): in `wildcatweb/src/code-generation/codeGenerator.js:303-309` the loop sleeps first and beeps after,
  so the third tick (440 Hz) runs straight into the first ending tone (also 440 Hz, `TEST_WAIT_END`, lines 94-98).
  Play uses different lines (297-301: beep, then sleep), so it may not have this problem; listen for it in step 7.
- **Priority change (Jenn, after step 7):** main concern is good code generation; sounds are low priority. Order is now paper mode (25 to 28 plus extra checks), December additions (14 to 24), then core steps 8 to 13 as time allows.
- **Reconnect after opening `?paper`:** Jenn picked the hub and it thought it was connected, but the Connect pop-up came back and they had to pick the hub a second time.
  Cause not proven (the console messages were gone). The app reopens the pop-up when the link drops (`BluetoothUI.jsx:71-87`), so the first link probably dropped right after connecting,
  perhaps because the hub was still releasing the link from the previous page. A student who refreshes the page could hit the same thing.
- **Setup for paper mode:** the motors on A and B are loose, not a drive base, so "drives forward" can't be checked directly; motor directions are checked instead.
- **Paper mode has no camera or card reader** (cards are dragged on screen), so "misread card" was tested as wrong or refused drops, missing value cards, empty steps and unplugged sensors.
- **A motor card with no wait after it does nothing visible (paper mode, step 25, real hub).** Board: Forward + Medium in step 1, nothing else. Jenn: "nothing happens when you do a run without a wait because the run starts, then it ends immediately and the motors turn off at the end of the code".
  The code agrees: the step only writes `motor.run(...)` and the program then ends (`codeGenerator.js:144-164`, `450-482`).
  The regular app has an optional auto-wait (Settings > Actions, off by default), but paper mode never passes it to the code generator (`usePaperRun.js`, `generatePythonCode(slots, ..., { simplifyColors })`), so turning it on can't help there.
  Possible fix, not made: in paper mode, add a pause after a motor card that is not followed by a Timer or sensor card.
- **HIGH PRIORITY (Jenn: "this is a huge issue"): clockwise card turns one motor counterclockwise (paper mode, step 25).** Jenn: "if I was a kid it would be confusing that the clockwise made one of the motors drive counter clockwise."
  This is deliberate in the code: ports A, C and E are flipped so a drive base goes straight (`SIDE_SIGN` in `paperToSlots.js`). With loose motors it contradicts the arrow on the card.
  - Jenn's idea (not sure yet, maybe a setting): a small drop-down off the card showing the hub with its six labeled ports, all grayed out except those with a motor; click a motor to deselect it; all selected by default.
  - Claude's note: choosing ports alone would not fix it, because A would still be flipped when it is the only motor selected. A motor selected on its own should follow the arrow; flipping only makes sense for a left/right pair on a drive base.
- **Timer pop-up closes after 3 idle seconds** (by design, `TimerStepper.jsx`). Claude missed it once while setting a timer; it may be short for students who need more time.
- **HIGH PRIORITY, design: nothing clearly shows that the program is running or waiting (paper mode, step 26).** Seen while step 4 (wait for button press) was waiting with the motors stopped, before the button was pressed.
  Jenn: "there is nothing to indicate that we are running (the faded arrow is too subtle) and there is nothing to indicate that we are stuck on a step--- e.g. that something is happening but it looks like nothing." "the waiting while stopped is not clear at all, very confusing. a kid would get stuck and i think a teacher would too."
  On screen at that moment: checks beside steps 1-3, a faint shadow on step 4, a faded Go arrow, a red Stop sign.
  Part of the cause: this computer asks for reduced motion (`prefers-reduced-motion: reduce`), so paper mode was in its "still" mode. There the running step's small symbol movement is removed and only the lift shadow is left (`StepSlot.module.css:142-210`).
  A running/waiting sign that does not depend on movement is needed either way. The version with movement on has not been looked at in this test.
- **Red card also accepts pink (paper mode, step 26 code).** The program waits for `color.RED, color.MAGENTA`, although paper mode has its own Pink card.
  Paper mode is documented as keeping pink and red apart (`known-issues.md:52`, `usePaperRun.js:17-21`), but `PaperApp.jsx:189` passes the shared Settings value, where "Simplify Pink and Red" is on by default.

## Extra paper mode checks

Screen checks, done by Claude in the app with no robot movement (not hardware results):

| Check | What happened |
|---|---|
| Fast card dropped on a Timer step | Refused ("Fast not placed"), board unchanged |
| Fast card dropped on a Stop motor step | Refused, board unchanged |
| Fast card dropped on an empty step | Refused, board unchanged |
| Red card dropped on a Backward step | Refused, board unchanged |
| Pink card dropped on a Red step | Replaced Red with Pink |
| Backward (step 1) dragged onto Stop motor (step 3) | The two steps swapped; Backward kept its speed |
| Step 4 dragged off the board | Removed; step 4 left empty, later steps did not move up |

After the step 26 to 28 answers Jenn said: "the code seems to work, so that is good, let's focus on design issues ... a bit."
So these were not run yet: an empty step in the middle, each speed and color card on the robot, a sensor card with no sensor plugged in, and a missing value card.

## Design decision from Jenn (2026-12-18): Paper is a theme

Jenn wants Paper to be a special theme, offered next to the normal ones (Retro, Antique, Modern),
that adjusts or hides other settings. Today Paper is a separate mode opened with `?paper`, and
its Theme tab offers the three normal themes, which change nothing on the paper board.
Not built: no app code was changed in this session. The settings check below lists what Paper
should keep, adjust or hide.

Jenn also suggested a **welcome splash screen**, like the hidden missions one, as a place to choose
Paper or the regular app. Today there is no button, link or setting that opens Paper from the regular
app: the only way in is typing `?paper` in the address (`wildcatweb/src/index.js:17`), and switching
reloads the page, which disconnects the hub.

**Getting out of Paper** has the same gap: the only way back is deleting `?paper` from the address.
Jenn's reason for making Paper a theme: it changes the overall look, and also the controls a bit.
So the Theme tab has to stay visible in Paper even when other settings are hidden, because picking
Retro, Antique or Modern there becomes the way out.

**Adjust, not hide: the step description and read aloud.** Jenn: a teacher might want these on paper too,
sitting underneath the paper, off by default. Today paper mode has no description area, so "Read each
step aloud" does nothing on the board.

## Settings check (2026-12-18): does each setting do what it says?

Method: change the setting, look at the place it should act, change it back. Regular app with the hub
connected, unless it says paper. These are Claude's checks of the screen, saved values and computer
sounds, not Jenn's pass/fail.

| Tab | Setting | Regular app | Paper mode board |
|---|---|---|---|
| Theme | Retro, Antique, Modern | Works: colors and font change | Does nothing (Paper forces its own look) |
| Theme | High contrast | Works: outlined icons, stronger borders | Works, but subtle: darker outlines on empty steps, black text |
| Theme | OpenDyslexic font | Works | Works |
| Theme | Border thickness | Works: 2, 4, 6, 8 px | Partly: only the empty step boxes change, not the cards |
| Theme | Custom colors (in high contrast) | Not tested | Does nothing |
| Reading | Five levels | Work on the Wait step; Advanced and Complex look the same there | Does nothing (all five) |
| Reading | Wait as dots, number, words | Works | Does nothing |
| Reading | Angle hidden, fraction, degrees; "Turn the dial" | Works | Does nothing |
| Reading | Light names, color names, port names | Works | Does nothing |
| Reading | Show captions | Works on Wait | Does nothing |
| Voice | Three voices | Works: speed and pitch differ | Does nothing: nothing is read aloud in paper |
| Voice | Volume | Works (40 and 0 tried) | Does nothing: paper mode has no voice (from the code) |
| Voice | Read each step aloud, and back to automatic | Works | Does nothing |
| Voice | Fun sounds | Works when a step is saved | Does nothing |
| Steps | Number of steps and Apply | Works, with two problems below | Works: 3, 5 and 10 tried; Go and Stop follow the last step. One wording problem below |
| Steps | Require Sequential Completion | Works: later steps lock and unlock | Does nothing |
| Steps | Use Command Labels | Works | Does nothing |
| Steps | Motors Go Back to Where They Started | Works. Jenn watched motor A in two runs, with 6 and then 5 seconds of turning: "pretty close" the first time, "definitely corrected to the original place" the second | Does nothing: paper's program leaves it out |
| Actions | All six action choices, dial steps | Works: the menu follows | Does nothing |
| Steps | Motors Go Back to 0 | Saved and set up, but never run on the robot | Does nothing (from the code) |
| Steps | Motors Stay Where They Are | Not compared on the robot | No reset in paper's program either way |
| Actions | Wait after each action, 1 to 3 seconds | Shows under the motor step; the pause was not run on the robot | Does nothing |
| Sense | Wait, Button, Color, longest wait | Works, with a problem below | Does nothing |
| Language | Spanish | Partly: only the sentence and voice change | Does nothing |
| More | Undo off, undo, undo and redo | Works | Works |
| More | Simplify colors (three) | Works in the color picker | Changes the program, not the board |
| More | Sound volume, previews, Reduce sound effects | Works | Does nothing |
| More | Reset all settings | Works: asks first, keeps the program and the number of steps | Not tried from paper |
| Cards | Hide, Component icons | Not shown there | Works |
| Cards | Paper+Color pictures | Not shown there | Works for Direction only. Speed, Color, Button, Time and Controls can be chosen but nothing changes |
| More | Reduce motion, Little animations | Setting is stored and applied; movement not visible because Windows has reduced motion on | Same |

Problems found:
- **Wrong warning when removing steps:** it says the last step "contains code" when that is only the Stop
  step that is always there, so it warns every time.
- **Changing the number of steps clears an unsaved step** without the usual "Save edits?" question.
- **Longest wait:** a 24-second wait stays at 24 after the longest wait is set back to 10.
- **Spanish** leaves step names, SECONDS, TEST, PLAY and Add Step in English.
- **Direction wording:** the motor button read out as "Slow Clockwise" makes a step described as
  "turns counterclockwise". Which one matches the real motor was not checked.
- **"Code will be deleted" in paper mode:** removing steps 4 and 5 gave this warning, but the card in step 5 came
  back when the number of steps went back to 5.
- **Volume 0 is not kept:** saved as 0, it came back as 80 after a page reload (`CustomizationContext.js:172`).
- **Stop stays on:** turning Clockwise on also turns Stop on, and turning Clockwise off leaves it on.

**Design idea from Jenn: show the motor reset in the step list.** When the program ends with the motors
going back (to the start or to 0), nothing on screen says so. Jenn wants a small "empty block" that says
"Reset motors", hanging below Stop like a little addendum (Jenn's choice after seeing a drawing with it
above Stop; "otherwise seems good"). The dashed "WAIT 3" tag that the automatic pause hangs under a step
is a close match to follow. Show it only when one of the two go-back choices is on.
Paper mode's program leaves the reset out today, so it would need that first.

**Design idea from Jenn: make the hub picture look closer to the real hub.** Jenn shared a line drawing of the
hub face as a "pretty accurate" reference, "if we want to have the button and matrix look sort of close".
Today `HubPicture.jsx` (the Lights step) draws a small light grid above a separate round button. On the reference:
- 5 by 5 square lights fill most of the width, with narrow gaps;
- the big round button sits close under the grid, with a left and right arrow button joined to its sides;
- the Bluetooth button is at the top right;
- port letters are beside the grid: A, C, E down the left and B, D, F down the right, level with rows 1, 3 and 5.

**Jenn's decision after the drawing:** only the light grid and the round button. No port letters, no Bluetooth
symbol, no arrow buttons. The light is a bright, clear ring around the button; the button's center shows the same
color more softly, because it shines through a white diffuser. Not built.

**Keep the proportions.** Jenn: the aspect ratio and the vertical position of the grid and button are essential for a
recognizable hub. Measured from Jenn's reference: body 245 wide by 386 tall; grid 177 by 169, starting 109 down; button
80 across, centered 335 down. The picture must never stretch.

**Hub colors (Jenn).** The hub is always white, in every theme, the same way the stop sign is always red. The light
grid can be white or a pale yellow. Not built.

**Jenn's decision for the port picker in paper** (the drop-down off a motor card): it keeps the port letters, A, C, E
on the left and B, D, F on the right. So there are two pictures: Lights without letters, the port picker with them.

**Liked, keep as they are:** the fun sounds ("those are nice and fun") and the slow talking.

The full design review, with the Paper theme list (keep, adjust, hide), is in
[design-council/paper-walkthrough-2026-12-18/README.md](design-council/paper-walkthrough-2026-12-18/README.md).

## Not run

Rows 8 to 24 were not run. Jenn moved the session to paper mode, then to design and settings, and these
are left blank, not passed. The settings check touched a few of them but did not complete any: the
motors going back to the start (part of 19) worked in two runs watched by Jenn.

## Regular app: ACTION and SENSE only on the right (Jenn)

The center column is a summary, not a control. Students choose ACTION or SENSE only on the right. The CHOOSE prompt with
its own ACTION and SENSE buttons came in with commit `d78bf9d` (December 15) and should be rolled back. Not done yet.

## Switching between paper and the regular app (Jenn)

The program does not come along, in either direction. Not built: there is no switch between the modes yet.

## Same words in both modes (Jenn)

Consistency is key for these students. Both modes use the same words: PLAY and WAIT. Paper should not say Go or Timer.
Not changed in the app yet.
