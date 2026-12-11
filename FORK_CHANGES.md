# What Toga's version changes from Eric's build

This file is for an AI agent (or a person) working in Eric's repo who needs to
know how Toga's version differs from it, and how to take any part of it.

Last updated: 2026-12-11.

## The two versions

| | Eric's build (upstream) | Toga's version (this repo) |
|---|---|---|
| Repo | `github.com/filkinsteez/mbs_bgtool` | `github.com/thisistoga/mbs_bgtool-TC` |
| Branch | `awe` | `awe` |
| Commit this file compares | `72fea63` (2026-12-11) | the commit this file is in |
| Live page | mbs-bgtool.vercel.app | mbs-bgtool-tc.vercel.app |

Toga's version is Eric's `72fea63` with the changes below on top. Nothing of
Eric's was removed. As of 2026-12-11 Eric's `awe` had no commits after
`72fea63`.

To see every difference as code, with both repos as remotes:

```bash
git diff 72fea63 <toga-commit>
```

To see one change, add its files from the list below:

```bash
git diff 72fea63 <toga-commit> -- src/tool/colorPairs.ts src/tool/colorPairs.test.ts
```

Nothing from Toga's version has been pushed or proposed to Eric's repo.

## How to read the list

Each change has:

- **What the user sees.**
- **Why**: who asked, when, in their words.
- **Files**: what to copy or diff.
- **Touches Eric's picture code**: yes or no. "No" means it is panel or
  tooling only, and the pictures Eric's build draws are the same.
- **Departs from an owner rule**: the rule in `AGENTS.md` it goes against, if
  any. "Owner" in `AGENTS.md` is Eric.

`AGENTS.md` in this repo has the full notes for each change, with dates and
quotes. This file is the short list.

## Summary

| # | Change | Touches Eric's picture code | Departs from an owner rule |
|---|---|---|---|
| 1 | Panel layout from Toga's Figma frame | No | Yes (pack strips two by two; titles) |
| 2 | Premade color mixes | No | Yes (some pairs Saffron disallows) |
| 3 | The page and a new pack start on the pack's first color mix | No | Yes (default mix; keeping Meta Blue's share) |
| 4 | Sliders hidden under "Adjust the color mix", with a switch per color | No | No |
| 5 | One color alone | No | Yes (removed 2026-11-17) |
| 6 | Meta Blue first in every pack strip | No | No |
| 7 | Shuffle reads "Randomized Position" | No | No |
| 8 | Sample headline over the preview | No | Yes (removed 2026-11-09) |
| 9 | Rush's bright whites held down | Yes (Rush only) | No |
| 10 | "Rush Part Two", a fourth mood (experiment) | Adds new code; small additions to shared files | Yes (three moods; no major changes) |
| 11 | Check scripts and sheet scripts | No | No |

Eric's Sunrise, Contour and Rush recipes, the Saffron hexes and pair rules,
the timeline, the exports, the formats, the filters and the MCP server's tools
are as in `72fea63`, apart from change 9.

## The changes

### 1. Panel layout from Toga's Figma frame

- **What the user sees.** Smaller type and more space. The pack strips are
  stacked one to a row, full width, 20px high, each name centered under its
  strip. The Mood pictures are taller than wide (110px). The pack strips and
  Mood pictures sit on the panel itself; cards with 17px corners hold the color
  mixes and the shape or position options. There is no "Colors", "Mood" or
  "Filter" title; the options' titles read "Pick a shape" and "Pick a
  position". A thin line parts the steps. A long name under a picture wraps to
  a second line.
- **Why.** Toga, 2026-12-10: "we generally want the type to be smaller", "a lot
  more padding and spacing, as things feel a bit cramped", "use this Figma
  frame as an example" (Figma file `CVBJn9E9ZW58Gn5yHgm80x`, node `4:334`);
  "remove the label 'colors'"; "Remove the 'filter' label and remove the 'mood'
  label".
- **Files.** `src/styles/tool.css` (352 added lines in three places, most of
  them one block at the end of the file; none of Eric's rules were removed or
  edited), `src/tool/TilePicker.tsx`
  (new options `stacked`, `divided`, `untitled`, `tall`, and tile kind `dot`),
  `src/tool/panelPickers.tsx`, `src/tool/Tool.tsx`, `src/tool/ToolPanel.test.ts`,
  `src/tool/TilePicker.test.ts`.
- **Touches Eric's picture code.** No.
- **Departs from an owner rule.** Yes. The owner asked for the pack strips in
  two rows of two (2026-11-13). The info icon he asked for at the right of the
  Colors title (2026-11-12) is at the right of "Color mix".

### 2. Premade color mixes

- **What the user sees.** A card titled "Color mix" between the pack strips and
  the sliders, with circles split into the mix's colors, three to a row. Picking
  one turns the pack's other colors off and sets the percents. A circle is
  ringed while exactly its colors are on.
- **The mixes** (percents are guesses unless marked):
  - Primary: All colors; Blue & White; Blue & Black; White & Black.
  - Atmospheric: All colors; Blue & Ice; Steel & Ice; Blue & Steel.
  - Bold: Blue & Cyan 60/40; Yellow & Orange 50/50; Blue & Yellow 60/40; Blue,
    Cyan & Yellow 50/25/25. No "All colors".
  - Elemental: Blue & Lime; Forest & Lime; Blue & Plum; Sand & Blue 50/50;
    Sand, Blue & Lime 35/40/25; Sand, Blue & Plum 35/40/25; Sand, Lime, Blue &
    Plum 20/20/35/25 (Toga's own percents). No "All colors". "Sand" is the
    pack's Tan.
- **Why.** Toga, 2026-12-10: "add another module that includes a few premade
  color pairs", "We're trying to simplify the choices people make"; later
  requests added the Elemental mixes; 2026-12-11: "Change 'combinations' to
  'color mix'".
- **Files.** `src/tool/colorPairs.ts` (the list is `COLOR_PAIRS`),
  `src/tool/colorPairs.test.ts`, `PairPicker` in `src/tool/panelPickers.tsx`,
  the `dot` rules in `src/styles/tool.css`.
- **Touches Eric's picture code.** No. A mix is only a `mix=` in the link; there
  is no new link parameter.
- **Departs from an owner rule.** Yes, in which colors sit next to each other.
  Saffron disallows Meta Blue next to Yellow (Bold's "Blue & Yellow") and Tan
  next to Meta Blue, Lime or Plum (every Elemental mix with Sand, since none of
  them has Forest, the one color Tan may sit next to). They are in because Toga
  named them. `saffronOrder` still
  orders the colors as well as it can.
- **Not solved.** In light mode a mix with White or Ice sets the panel's mix but
  the picture leaves the ground out, so the sliders then show colors the ringed
  mix doesn't name.

### 3. The page and a new pack start on the pack's first color mix

- **What the user sees.** A plain link opens on Bold's "Blue & Cyan", not on
  every Bold color. Picking a pack sets that pack's first mix.
- **Why.** Toga, 2026-12-10: "All colors for bold should never occur", "For each
  color pack, make the first combination the default combination to show".
- **Files.** `startMix` in `src/tool/colorPairs.ts`, `openingState` in
  `src/tool/state.ts`, `src/tool/Tool.tsx`, `src/tool/state.test.ts`.
- **Touches Eric's picture code.** No.
- **Departs from an owner rule.** Yes. The owner's default is Meta Blue at half
  or more with the other colors even, and a new pack keeps Meta Blue's share. A
  link that names a pack without `mix=` still opens on the owner's default mix,
  so old links and the MCP server's links draw as before.

### 4. Sliders hidden under "Adjust the color mix", with a switch per color

- **What the user sees.** The color sliders are hidden when the page loads; a
  row reading "Adjust the color mix" shows and hides them. Each slider has a
  switch at its right that turns the color off (0%) and back on at the share it
  had. The Light mode toggle stays outside the row.
- **Why.** Toga, 2026-12-10: "make a show/hide for the sliders"; "next to each
  color in the adjust combination section, I'd like to be able to quickly turn
  a color on and off".
- **Files.** `src/tool/Refine.tsx` (new), `src/tool/MixControl.tsx`,
  `src/tool/Tool.tsx`, `src/light/color/mix.ts`, `src/light/color/mix.test.ts`.
- **Touches Eric's picture code.** No.
- **Departs from an owner rule.** No.

### 5. One color alone

- **What the user sees.** The switches go down to one color, which then has
  100%. The picture is that color in its own lighter and darker shades. The
  sliders alone still keep two colors on. The link is `mix=meta-blue:100`.
- **Why.** Toga, 2026-12-10: "having the option to just pick one single color,
  but giving it all the treatments".
- **Files.** `src/light/color/mix.ts` (`soloMix`, and the switch rule),
  `src/light/color/mix.test.ts`, `src/tool/MixControl.tsx`.
- **Touches Eric's picture code.** Only `mix.ts`, which now accepts one color.
  The color stage was not changed.
- **Departs from an owner rule.** Yes. The owner tried one color at 100% and
  took it out on 2026-11-17 ("mmm i dont like just one color"). The MCP server
  still asks for two colors.

### 6. Meta Blue first in every pack strip

- **What the user sees.** Each pack strip starts with Meta Blue, then the pack's
  other colors in the pack's order. Only the strips changed; the pictures, the
  sliders and the circles keep their orders.
- **Why.** Toga, 2026-12-11: "for all the color pack colors, blue should be the
  first color in each of those strips".
- **Files.** `PackPicker` in `src/tool/panelPickers.tsx`,
  `src/tool/TilePicker.test.ts`.
- **Touches Eric's picture code.** No.
- **Departs from an owner rule.** No.

### 7. Shuffle reads "Randomized Position"

- **What the user sees.** The Shuffle button's label, in every mood. It does
  what Shuffle did.
- **Why.** Toga, 2026-12-10: "Change the shuffle button label to be 'Randomized
  Position'".
- **Files.** `src/tool/Tool.tsx`; `scripts/light/drag-check.mjs`,
  `look-switch.mjs` and `motion-check.mjs` look for the new label.
- **Touches Eric's picture code.** No.
- **Departs from an owner rule.** No.

### 8. Sample headline over the preview

- **What the user sees.** A last step in the panel, "Test with a headline", with
  Off, Left and Center. It shows "Lorem ipsum / dolor sit amet." in white
  Optimistic Medium over the preview: Left at the image's upper left, Center at
  its middle. Preview only: not in the exports, the link or the history. The
  drag hint hides while it shows.
- **Why.** Toga, 2026-12-11: "add a new feature that uses the font in the layout
  as a way to test whether a gradient is working with typography".
- **Files.** `HeadlinePicker` in `src/tool/panelPickers.tsx`,
  `src/tool/Preview.tsx`, `src/tool/Tool.tsx`, `.tool-headline` in
  `src/styles/tool.css`.
- **Touches Eric's picture code.** No.
- **Departs from an owner rule.** Yes. The owner removed a sample headline
  toggle on 2026-11-09.

### 9. Rush's bright whites held down

- **What the user sees.** In Rush, the brightest light stops at a light shade of
  the colors instead of white, so white type reads over it. Not in light mode.
  Sunrise and Contour draw as before.
- **Why.** Toga, 2026-12-11: "for Rush, can we clamp the whites, the bright
  whites, a little bit? When using it with white type, it's not legible".
- **Files.** `src/light/color/stageGlsl.ts` (`CLAMP_TOP` 0.86, `clampLight`, the
  uniform `uMixClamp`), `src/light/color/stage.ts` (sets `uMixClamp` for
  `rush.*` recipes). Commit `6ee7bfe` is this change alone.
- **Touches Eric's picture code.** Yes: Rush's pictures are a little darker at
  the top end. This is the only change to pictures Eric's build already draws.
- **Departs from an owner rule.** No rule names it, but the owner asked for no
  major changes after 2026-11-12, each shown next to the baseline first.
  `scripts/light/rush-type-sheet.mjs` renders the before and after.

### 10. "Rush Part Two", a fourth mood (experiment)

- **What the user sees.** A fourth Mood tile. The picture is soft patches of the
  pack's colors smeared toward one vanishing point, with tapered ends. Each
  color covers its slider share of the frame, and neighbours blend straight
  into each other. One or two light streaks (a very light tint of the color under them, not
  pure white) and one or two shadows run along the rays, placed by the
  seed. A shadow has one firm edge with a paler line along it and fades out
  slowly to its other side, and it takes each color it falls on to a deeper
  shade of that color (Meta Blue to navy, Yellow to gold). Rush is unchanged.
- **Why.** Toga, 2026-12-11: "for experimentation purposes, can you please
  create another mood called 'Rush Part Two'?"; then, with a reference photo,
  "not quite. can we try and get it closer to this?"; then "Can you add a
  streak or two of white and dark streaks to the rush pt2"; then "can you dim
  the white streaks a little so its not pure white"; then "make the black
  streaks feel more like a shadow than just a black streak. I think that's
  actually one of the things that the original Rush did pretty well: giving
  the rush feeling a little bit of depth".
- **Files.**
  - New: `src/light/recipes/rush/point.ts` (the recipe `rush.point`),
    `src/light/color/rushPointStage.ts` (its colors),
    `src/light/recipes/rush/point.test.ts`, `public/panel/rush-point.webp`,
    `scripts/light/rush2-sheet.mjs`.
  - Small additions to shared files, each a new case or entry for the mood id
    `rush2` or the look `rush.point`: `src/light/scene.ts` (`MoodId`,
    `HIDDEN_RECIPE_IDS`), `src/light/recipes/index.ts`,
    `src/light/color/stage.ts` (a branch in `prepareColorStage` and an entry in
    `LIGHTNESS_ONLY`), `src/light/color/stageFields.ts`,
    `src/light/engine/programRenderer.ts` (skips the motion anchor, as for
    `sunset.merged`), `src/tool/state.ts`, `src/tool/dialConfig.ts`,
    `src/tool/controls.ts`, `src/tool/motion.ts`, `src/mcp/describe.ts`,
    `src/mcp/links.ts`, `scripts/light/panel-pictures.mjs`.
  - Commits `e94249d` (first version), `1c2e08b` (second version) and the two
    whose titles start "Rush Part Two:" after it (the streaks, the dimmed
    white streaks, then the shadows) are this change alone.
- **Touches Eric's picture code.** It adds a mood and does not change what the
  other three draw.
- **Departs from an owner rule.** Yes. The owner's panel has three moods
  (2026-11-09), and he asked for no major changes after 2026-11-12. The MCP
  server does not offer the new mood.
- **Not decided.** Whether it replaces Rush, its name, and where the point sits
  by default. Light mode in it is a first pass.

### 11. Check scripts and sheet scripts

- **What it is.** Scripts that render sheets for looking at a change:
  `scripts/light/combo-sheet.mjs` (every color mix in each mood),
  `one-color-sheet.mjs`, `rush-type-sheet.mjs`, `rush2-sheet.mjs`. Two more,
  `shadow-sheet.mjs` and `two-color-sheet.mjs`, were written for rules that are
  no longer in the code (see below) and can be ignored.
- **Touches Eric's picture code.** No.

## Tried in Toga's version and taken out

These acted on the Sunrise color code from before `72fea63` and are not in the
code now. They are at tag `toga-v1-2026-12-11` and branch `archive/toga-v1` on
Toga's fork.

- Sunrise with exactly two colors drawn as two zones, one per color.
- Softer shadows in Sunrise with one or two colors on.
- Bold in Sunrise with 90% of its shadow removed.
- Bold's Yellow in Sunrise with no shadow.

## Taking a change into Eric's repo

- Changes 1 to 8 and 11 are panel and tooling. They can be taken together:
  nothing in them changes a picture. Changes 2, 3 and 4 depend on each other
  (`colorPairs.ts`, `Refine.tsx`, `MixControl.tsx`), and change 1's CSS styles
  all of them.
- Change 9 is one small commit on the color stage.
- Change 10 is self-contained: two new source files, a test, a picture, and one
  new case in each shared file listed.
- After taking any of them, run `npm test` and `npm run lint`. On Toga's side
  all 794 tests passed at the time of writing. `npm run lint` reports 2 errors,
  both in `prototypes/` files that are the same as in `72fea63`, and none in
  `src/` or `scripts/`.

## Keeping this file current

Whoever changes Toga's version adds or edits an entry here in the same commit:
what the user sees, why, the files, whether Eric's picture code is touched, and
any owner rule it departs from. When Eric's newer work is merged in, update the
commit in the table at the top.
