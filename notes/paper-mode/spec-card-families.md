# Paper mode change spec: card families, value spots, Component icons toggle

Source: design agent, after the first-pass build. Where this conflicts with the handoff or earlier answers, this wins.

## User rulings for this spec (2026-12-16)
- Paper mode is a **layout of the main wildcatweb app**, not a separate app. Reuse the app's settings menu (CustomizationPage + CustomizationContext + "customizationSettings" storage), High contrast, Reduce motion, Simplify colors (Sense tab), undo (useSlotHistory + undoMode), dialogs and Bluetooth popup. Build toward a future "Paper layout" choice that can combine with any theme (e.g. retro). Don't make new components where an existing app piece can be reused.
- Behaviour stays consistent with wildcatweb (e.g. the Bluetooth popup auto-opens after 2 s, as in the main app). Only the card-based coding layout and its customizations differ.
- Timer default stays 3 (current TIMER_DEFAULT).

## 0. Paper mode is a theme
- Map handoff tokens onto existing CSS custom properties wherever one fits; add `--paper-` ones only where nothing exists.
- Paper rows go in the existing settings menu, not a separate screen. Use the app's motion and contrast settings.
- Style the existing Bluetooth popup per handoff 5.9 (picture first, border, radius, type). Don't rebuild it.

## 1. Problem
Every slot is drawn full size; half-size tray cards grow into full cards when dropped, with an icon appearing on the left. Paper cards can't change size.

## 2. Grammar
- THING cards are full size (248.10 x 123.87): forward, backward, stop motor, timer, and colour/button sensor cards (only when Component icons is on).
- VALUE cards are half size (113.62 x 97.23): speeds, colours, button states.
- Cards never change size when they move. Scale is only for distance (0.86 under a stack -> 1). Remove the half-to-full grow.

## 3. Value spot
- 113.62 x 97.23 units, inset 13 from the wide card's right edge, vertically centred, radius 12.
- Empty: 2-unit dashed #8c8c8c outline, no fill. High contrast: 2-unit dashed #000.
- Filled: the value card sits exactly on it.

| Thing card | Value spot | Accepts |
|---|---|---|
| Forward, backward | yes, optional; also shown on the tray cards | speed |
| Stop motor | none | none |
| Timer | yes, always filled | its number (solid square with the number; tap opens stepper) |
| Colour sensor (icons on) | yes, required | a colour |
| Button sensor (icons on) | yes, required | a button state |

If the speed card type is hidden, forward and backward lose their spot.

## 4. Tray
- Timer becomes a full-size thing card in the SENSE column at the timer's current position: bare clock left, number square right with the default value. Drags into a step as one card, at every setting.
- Speed, colour, button stay half-size value cards in place.
- No sensor thing cards in the tray.

## 5. Drop rules (both settings)
| Dragged | Onto | Result |
|---|---|---|
| Direction or stop motor | empty slot | lands (press) |
| Direction | motor step | replaces direction, keeps speed |
| Timer | empty slot | lands with its number |
| Speed | a direction card's value spot | lands in the spot (press, animal arrival 6.7) |
| Speed | anywhere else | refused (no-shake, return home; valid spots breathe) |

While a value card is dragged, its targets are the value spots that accept it, not the whole step. "Near" is measured to the spot's rectangle. Colour/button targets depend on the toggle.

## 6. Component icons toggle (colour and button only)
Replaces the sensor-identity level row; a toggle "Component icons" in the existing settings menu. Default off.

### 6a. OFF (default)
- Tray: no sensor row-label icons; SENSE column not shifted; column spacing 150.
- Colour/button value card dropped on an empty slot sits alone, left-justified (inset 13 from slot left, vertically centred), normal press. No sensor card, no spot.
- Targets: empty slots (whole-slot outline) and steps holding a value of the same family.
- Same family -> replace value in place, press. Any other filled step refuses.
- Dragging the value card out removes the whole step. Undo restores it.

### 6b. ON
- Tray: sensor icons as row labels left of the colour grid and button row. SENSE column shifts right 100, spacing 136.
- Colour/button value card dropped on an empty slot plays "sensor card arrives underneath":
  1. Value card stays lifted (rotate -2deg, scale 1.04, shadow-lift) and moves over the slot's value-spot position, 150 ms ease-out.
  2. Matching sensor card rises beneath (lower z): scale 0.86, opacity 0, translateY(10) -> 1, 1, 0 over 300 ms ease-out. Its spot ends exactly under the value card.
  3. Value card presses: scale 1 -> 0.97 -> 1, 80 ms + 160 ms ease-out; shadow drops.
  Total ~600 ms. Still mode: both appear instantly.
- Dropping onto the matching sensor's spot replaces the value (press). Mismatched or motor step refuses.
- Dragging the value out removes only the value; sensor stays with an empty dashed spot. Dragging the sensor card (not on the value) removes the whole step. Undo reverses either.
- A sensor card with an empty spot is incomplete: its spot breathes (6.4 timing) until filled. While any step is incomplete Go stays ready, and tapping it makes the incomplete spots breathe once instead of running.

### 6c. Switching with steps on the board
- Off -> on: each colour/button step plays the arrival in place; value moves from left-justified to the spot (300 ms ease-out) then presses. Top to bottom, 80 ms apart.
- On -> off: each sensor card fades (150 ms), value moves to left-justified (300 ms ease-out).
- Still mode: instant.

## 7. Unchanged by the toggle
Direction cards and their speed spot; the full-size timer card and its number spot; speed drop rules.
