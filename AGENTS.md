# Notes for coding agents

The app lives in `wildcatweb/` (React, Create React App, CSS modules).

## Styling: always use the theme CSS variables

Colors, spacing, font sizes, borders and radii must come from the CSS variables in
`wildcatweb/src/themes/tokens.css` (for example `var(--color-...)`, `var(--spacing-...)`,
`var(--font-size-...)`). Do not hardcode values such as `white`, `black` or `#fff`.

This matters because the themes and accessibility modes (high contrast, large text,
dyslexia font) work by redefining these variables on `body` (see `body.high-contrast`
in `tokens.css`). A hardcoded color is left out of that swap. For example, it can turn
invisible in high contrast mode.
