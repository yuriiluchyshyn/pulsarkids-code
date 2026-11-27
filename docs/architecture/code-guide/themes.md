# Themes (`src/core/theme`)

> Перенесено з `CLAUDE.md` 2026-11-27 (розділ «Themes»). Оновлюй тут, не в `CLAUDE.md`.

A theme is a deep skin (palette, mascot, goal, artifact, time token, chest, treasures), not just colours. Wherever the mascot moves (the progress track, the number maze) it is drawn with `components/theme/Mascot.tsx`, which makes it look the way it is going — towards the goal after an answer, back when it slides back; a theme tells how its pictogram turns with `mascot.faces` (drawn in profile, looking left or right → mirrored) and `mascot.tilt` (points along its nose, like the rocket → turned). `ThemeProvider` writes the palette to CSS custom properties on `:root`; components use CSS Modules and read only those variables. A child's `themeId` is `null` until chosen and resolves to the neutral `galaxy` theme.
