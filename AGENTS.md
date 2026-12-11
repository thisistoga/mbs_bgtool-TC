<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

3D mode and the Meta symbol were removed on 2026-11-02 by owner decision. Do not bring them back unless the owner asks.
Later on 2026-11-02 the owner asked for crops of the Meta logo outline as Contour light shapes. Use the official path from git history (`git show 5efa956^:public/icon-fill.svg`). Never show the whole logo, and no 3D.
Contour's Halo layout of separate circles (a big ring with smaller rings beside it) was removed on 2026-11-11 by owner decision ("dont think we need this one"). Do not bring it back unless the owner asks.
On 2026-11-24 the owner cut Contour's rounded squares, the layouts Corner and Close ("lets cut the rounded rectangle squares and make sure the rest of the shapes are using the meta logo"), after the stakeholders agreed on 2026-11-23 to keep only the symbol. Every Contour layout is a crop of the Meta logo. Horizon and Wash, which were rings, crop a loop's outer curve and keep their light: light behind the edge with rays, and the soft wash. The seeds that drew a rounded square draw a logo crop turned a quarter, and every other seed keeps its design. Do not bring rounded squares or rings back as Contour shapes unless the owner asks.
On 2026-11-12 at 8:26 AM the owner asked for no major changes ("i think we're getting into a decent place so i dont want any major changes going in. i feel like we were flip flopping on quality yesterday"). The pictures at git tag `saved-2026-11-12` are the baseline. Only small fixes go in, each shown to the owner next to the baseline first. Rush's fixed color order and the Sunrise Elemental top-edge fix stay out unless he asks for them.

## Backgrounds are light (owner directive, 2026-11-02)

- Every background is light. Add light in linear RGB so colors blend
  seamlessly without mud: the bridge between two hues is lighter, never
  darker than both sides; every edge is soft; bright light goes smoothly
  to white. One exception, light mode (below): there the ground is White
  or Ice, and the colors fade into it through their own paler shades.
  A second exception, pictures with no white or light color on (below):
  there the brightest light stays a light shade of the colors that are
  on.
- Light mode (owner, 2026-11-25: "Yes: version A behind a 'Light mode'
  toggle in the Colors card (Primary and Atmospheric only), White/Ice
  hidden and counted as no color, with the three fixes first"). It
  answers the concept file note of 2026-11-23 ("Can we introduce a dark
  mode / light mode that makes the grounding color either white or black
  respectively"), Chris Cusson ("if you have, like, a solid color
  background that the gradient sits on top of, you can toggle between a
  white background and a black background, and the colors would respond
  to that"), Toga ("with Contour, there's no way to make that feel
  optimistic and bright") and the owner on 2026-11-24 ("lets add in a
  light/dark mode for atmospheric and primary"). The prototype and its
  other versions are in `prototypes/light-mode/`.
  - A "Light mode" toggle under the color sliders in step 1, only for
    Primary and Atmospheric, off by default. Off is the dark look, pixel
    for pixel as before. The link has `mode=light` only while it is on;
    Bold and Elemental ignore it and leave it out of the link.
  - The ground is White in Primary and Ice in Atmospheric. While light
    mode is on, White's row (Ice's) stays in its place, greyed out at 0%,
    and can't be changed, so the rows under it don't move up (owner,
    2026-11-30: "i dont like how these jump (we're removing a color) we
    should probably just disable"); the other colors keep their ratio on
    5% steps. Turning it off brings White or Ice back at the share it
    had.
  - Where a color's light reaches its own hex's luminance nothing
    changes. Where it is weaker, the color rises toward the ground
    through its own paler shades (its ramp) instead of falling to black.
    Meta Blue and Steel keep a pale tint of themselves where their light
    is dim.
  - Dark colors (Near-black, and Slate mostly) stay dark where their
    light reaches their hex. Where their light changes slowly they fade
    into the ground under 80% of their own light, so faint structure in a
    dim room, which the dark look hides, doesn't show as grey blotches;
    where it falls fast they fade like Meta Blue, so edges stay soft.
    Round a dark color shown at its own light the picture keeps the dark
    look, so Meta Blue meets Near-black through its own deep shade, not
    a white line.
  - The share solve counts each color as the light-mode picture shows
    it, with White and Ice as no color. `color-shares.mjs --light` and
    `slider-sweep.mjs --light` check light mode.
  - Brighter light mode (owner, 2026-12-07: "theres like indiscernable
    difference between light and dark mode... light mode was like almost
    white with the blue hues", picking Option 2 from
    `artifacts/light-mode-bright/compare.jpg`): replaces the per-color
    threshold and kept-dark suppression with one monotone curve from each
    design's ambient floor (White or Ice ground) to softened peak shades
    of Meta Blue and the darker accents along their ramps
    (`LIGHT_MODE_CURVE` in `src/light/color/stageLight.ts`), so Contour
    Wash, Sunrise, Rush, and Contour Bend/Horizon all read as bright and
    mostly White or Ice with clean blue hues, while Dark mode (Off) stays
    pixel-identical.
- Pictures with no white or light color on (owner, 2026-11-30, picking
  "light blue instead of white" from three options). It answers the
  stakeholders on 2026-11-23 ("white is off, but you still see white, so
  it feels kind of broken"; with Plum turned up, "it's like we're seeing
  3 instead of 2") and the owner on 2026-11-24 ("right now you can get
  two of similar color blue + dark blue but there is white in the
  middle, so we might need to revisit our logic for mixing two colors").
  - With White, Ice and the light colors (Cyan, Yellow, Lime) off, the
    bright half of the light moves down the way a lower exposure would:
    most at the very top, none in the darks. The light keeps its whole
    rise and fall, and its brightest point is a light shade of the
    lightest color that is on (a light Meta Blue), not white. A grey
    pair (Slate and Near-black) keeps a light grey shine. Thin lines
    brighter than the rest level off just over that light shade. A dark
    color's pale shades keep some of its color, so Primary's Near-black
    goes a light slate blue, not grey (`src/light/color/stageNoWhite.ts`).
  - It fades in evenly per slider step as White, Ice and the light
    colors go down: over their last 20% in Primary and Bold, and over
    the last 10% of Lime or Ice in Elemental and Atmospheric, whose
    default mixes hold 10%. The default mixes draw as before, and so
    does light mode, whose White or Ice ground counts as White on.
  - The owner turned down a version that capped the brightest light
    ("but the blending of colors there looks disgusting", "it looks way
    too uniform", "and the transition falls off way too fast"). He did
    not pick the options with a wider blend between the colors or with
    the dark color kept darker. The prototype is in
    `prototypes/two-color-fix/`, and the options are in its git history.
  - With a light color on, pictures keep their white or cream. On
    2026-12-02 the owner said no to a version in which any picture with
    exactly two colors kept its brightest part a light shade of them
    (Yellow with Orange-red a light apricot, not cream; Cyan with Meta
    Blue a light aqua, not near-white), after seeing it next to the
    picture he had sent on 2026-12-01 with Yellow 15% and Orange-red 85%
    ("im still seeing white inbetween colors"). It is on branch
    agent/two-color-light (d4b555cb). Don't bring it back unless he asks.
- Boundaries between colors are organic. They curve, drift and change
  softness along their length, and neighbouring boundaries are not
  parallel. No straight, ruler-like or evenly spaced boundaries.
- Pack hexes and hue order were updated on 2026-12-10 (owner, Figma
  section `489:16423`) to match Saffron's hexes and allowed transition
  pairs (`src/light/color/packs.ts`, `src/light/color/saffron.ts`).
  Packs never mix.
  - Primary: White `#FFFFFF`, Meta Blue `#0064E0`, Near-black `#1C2B33`
  - Atmospheric: Meta Blue `#0064E0`, Ice `#D7E7EE`, Steel `#7CA0B7`,
    Slate `#53606A`, Near-black `#1C2B33`
  - Elemental: Tan `#B69D74`, Forest `#174A3A`, Lime `#D4F57A`,
    Meta Blue `#0064E0`, Plum `#410740`
  - Bold: Meta Blue `#0064E0`, Cyan `#25C8EE`, Yellow `#FFD61E`,
    Orange-red `#FF4F00`
  - When middle colors are off, active colors reorder to avoid Saffron's
    disallowed pairs (for example Bold without Cyan orders Meta Blue,
    Orange-red, Yellow; Atmospheric avoids Meta Blue beside Slate).
- Sunrise (`sunset.merged`, updated 2026-12-10/11, Figma `469:6` and
  `469:7`): built from broadly blurred 10:1 crops of the official Meta
  symbol (`src/light/recipes/sunset/symbolField.ts`, `symbolCrops.ts`,
  `src/light/color/sunsetStage.ts`), using pack-only Oklab transitions
  sized by the sliders with Contour-style dragging (the crop stays
  anchored while short drags hug a stretch of the symbol curve and long
  drags open to the full sweep). Sunrise has four single-row Position
  tiles (`Arch`, `Cross`, `Outer`, `Inner`, seeds 1–4) covering four
  distinct quadrants, plus Shuffle across 24 curated 10:1 crops.
- Colors that are neighbours in the hue order blend through the color
  between them, as on the owner's slide (owner, 2026-11-11): Cyan fades
  through green into Yellow, and Meta Blue through indigo into Plum. The
  blend keeps its color and never goes grey or brown. For neighbours this
  replaces the lighter bridge and the lighter meeting line.
- Changing the color pack keeps the design (owner, 2026-11-09): the same
  mood, seed, drag and format give the same shapes, light positions and
  light and dark layout in every pack, and only the colors change. Shuffle
  gives a new design. One exception (owner, 2026-11-10): where two colors
  far apart in hue meet and are not neighbours in the hue order, the
  light along that thin meeting line rises so
  the meeting reads lighter instead of grey, and how much it rises may
  differ by pack. Shapes, light positions and the light and dark layout
  stay the same. The color sliders, like the pack, change only the
  colors.
- The color sliders set the picture's color makeup: each color covers its
  set share of the picture's colored area (owner, 2026-11-11: "as long
  as the sliders represent the color makeup and they're as close as
  possible to the actual color swatches thats fine").
  - A color takes the light nearest its own swatch first and reaches into
    brighter or dimmer light only as far as its share needs, in paler or
    deeper shades of itself that stay as close to the swatch as that
    light allows.
  - Cranking a slider must make the picture mostly that color, near its
    swatch, in every mood.
  - Black backgrounds don't count toward any color. In light mode the
    White or Ice ground doesn't count either.
  - The sliders move in 5% steps in every pack, and every percentage they
    set is a multiple of 5 (stakeholders, 2026-11-23: "Can we round out
    these numbers and lock them simple numbers like maybe 5, 20, 50,
    ...?"; owner, 2026-11-24, who chose 5% steps with round default
    mixes). They replace the steps the owner asked for on 2026-11-11
    ("segmented. so in 25% increments", "or 20 if there are 5 colors"),
    which were 25% in Primary and Bold and 20% in Elemental and
    Atmospheric. Each color that is on keeps 5% or more and goes up to
    90%, or less while more colors are on, since each of them keeps its
    5%. A link without `mix=` opens on the default mix, so links made
    before 2026-11-24 without one show the new defaults. A link with
    `mix=` keeps its own percentages, even ones that aren't multiples of
    5, until a slider moves. The sliders show DialKit's marks every 10%.
  - One color at 100% was tried and taken out on 2026-11-17. At 2:27 PM
    the owner asked for it ("can we make it so you can 100% of one color
    and its just mixed with white?"), and at 4:39 PM, after seeing every
    color at 100% with white, he said "mmm i dont like just one color".
    The sliders stop short of 100% again, as before (at 90% at most
    since 2026-11-24). The change is saved in
    `artifacts/color-100/one-color.patch` (with `stageSolo.ts` beside it)
    in case he asks for it again.
  - On 2026-11-11 at 6:03 PM the owner had the color stage rolled back to
    the 2:36 PM version (28a0ebd2), which he had said "feels more inline
    with expected behavior". The later versions broke the gradient
    elsewhere ("the gradient and control is still fucked. it was working
    earlier today"). Change the stage only in small steps, each shown to
    the owner on a full before-and-after sheet before it lands.
  - In Contour no color paints the faint haze far from the rim in a deep
    shade of a light color. Counting shares by area over all the haze had
    painted small colors over the dark top as a maroon field ("looking
    splotchy as hell"). The fix of 7:00 PM (a9aadb02) counted shares by
    light instead, but it lost the warm colors along the rim, Elemental's
    purple haze and Atmospheric's blue arc. At 8:50 PM the owner chose to
    build out Research's proposal (report 5): near the rim colors count by
    area again, and the haze far from strong light goes to Meta Blue's dim
    glow or a darker pack color that suits it (Plum, Forest) and counts
    toward no share. It lands only after he sees it side by side. On
    2026-11-12 at 7:20 AM, after a hard refresh of his browser, the owner
    said the current Contour (a9aadb02) "looks way better now. we can keep
    whats in there currently", so that build-out is on hold.
- Small changes give small changes (owner, 2026-11-11: "colors pop in and
  out from really small adjustments"). A slider step or a drag of a few
  pixels changes the picture in proportion. No color appears or
  disappears, and nothing swaps sides. Every choice the stage or a look
  makes blends over a range instead of switching. The line sweep and a
  slider-step sweep show no color jumps.
- Dragging moves the light and keeps the picture's colors (owner,
  2026-11-11: "dragging control to change color often overrides all
  original colors to just meta blue it should retain its original"). The
  pack colors a seed shows at its default view stay in the picture under
  any drag; a drag never turns them into Meta Blue.
- The color stage is always on, with no user setting (owner, 2026-11-11:
  "should be on and not a setting surfaced to users"). The preview, the
  export and the history all render through it.
- Build systems, not copies. Shapes, light and packs combine with the
  seed into endless backgrounds. The moodboard references test whether
  the system reaches the needed quality; matching them is not the goal,
  so no special cases that only serve one reference.
- Light behaves like real light, or close to it. Light from every point
  of a source adds up, seen through haze and a lens. No glow computed
  from the distance to the nearest edge: it makes creases at corners
  and pinch points that real light never has.
- No light at pinch points (owner, 2026-11-09: "no light at these pinch
  points for contour rim"). Along a Contour outline the light fades to
  dark before a sharp tip or a corner that turns sharply, and the hot
  spot stays on smooth stretches.
- Forms are soft, organic and rounded, never hard or angular (owner,
  2026-11-10: "forms should be soft, organic, rounded, not hard and
  angular"). No straight runs, sharp corners or pinch points in a shape.
  Blur is soft and smooth, never streaky, and each color's light spreads
  into the colors around it.
- Reference images are visual targets only. Never feed reference pixels
  to the renderer.
- Every visual change gets a visual audit: render it, put it next to the
  target, and look at the images. Code checks are not enough.
- Sunrise (the old Sunset) and Contour first, then Rush (the old Warp
  Speed; its moodboard is node 4:439 of the concept file; the owner
  started it on 2026-11-09). Filters: Grain and Pixel. The owner removed
  ASCII on 2026-11-09, and a Paper filter on 2026-11-12 ("no paper"); don't
  bring either back unless he asks.
- Sunrise's gradient follows the drag arrow at any angle, like a design
  tool's gradient tool: its bands cross the frame at right angles to the
  arrow and stack along it (owner, 2026-11-11: "here i'm dragging left to
  right and the gradient is drawing bottom to top. it should follow the
  drag direction of the arrow"). The horizon tilt limits of 2026-11-04 no
  longer apply to Sunrise. The owner repeated it on 2026-11-11 at 2:46 PM:
  "sunrise drag control is not respecting drag direction again. i thought
  we fixed this? fix it."
  - The light is strongest where the drag starts and runs along the arrow;
    at the arrow's end the gradient has reached its far colors.
  - Drag left to right: upright bands, stacked left to right.
  - Drag bottom to top: level bands, stacked bottom to top.
  - Drag on a diagonal: bands at right angles to that diagonal, stacked
    along it. Drags from a corner give bands across the frame, not fans or
    a V.
  - The bands stay organic: they curve and drift and are never parallel.
  - A drag never changes which colors show or their shares.
  - The tilt comes from the drag only; seeds don't tilt the default view
    (owner, 2026-11-12: "tilt should be controlled by drag not random seed").
  - A test in the repo checks the direction. Don't change Sunrise's drag
    handling unless it passes.
  - The colors lie along the arrow in a fixed order for each pack: the
    pack's lighter end at the drag start, its dark end toward the arrow's
    end and on the dim ground at the start (navy in Bold), never brown or
    maroon. A small drag or slider step never flips the order (76cadf81,
    approved by the owner on 2026-11-11 at 8:43 PM after his report at
    7:07 PM: "unpredictability with spots and color direction flips of
    the gradient").
  - With Meta Blue set low, the dim far side of the picture turns navy
    instead of light colors stretching into it, and that navy counts
    toward no color's share, so Yellow and Cyan meet through green, not
    olive (owner, 2026-11-12). The owner accepted that the Meta Blue
    slider then barely changes the picture between about 5% and 28%.
- Rush is soft, with its light smeared along each band like a long
  exposure (owner, 2026-11-11, approving the round 27 candidate: "Yes,
  this is it"). A few seeds may look alike in Rush ("OK, a few
  near-repeats are fine"), so its alike check is reported, not a gate.
  Which way Rush's colors run comes from the pack's default mix, so a
  slider step never flips them (owner, 2026-11-12).
- Owner feedback of 2026-11-09 (concept file node 86:380) changes the
  panel:
  - Three moods, each one option with no Look picker: Sunrise, Contour
    and Rush. Each mood's looks merge into one look that keeps some
    variety, with fewer variations so the results look branded. Code ids
    such as `sunset.bands` stay.
  - Controls stay minimal for non-designers: Shuffle, and the filter's
    Strength. The light's Strength slider (removed by the owner later on
    2026-11-09), Softness and the mood controls (Light position, Horizon)
    are gone, and looks are softer in general. No Seed slider (owner,
    2026-11-06).
  - The panel is four numbered steps, top to bottom: "1. Pick a color
    pack" (the pack strips, the color sliders and, for Primary and
    Atmospheric since 2026-11-25, the Light mode toggle), "2. Pick
    a mood" (the moods, then three picture options in Contour and Sunrise
    since 2026-11-24, then Shuffle; Play sat under it from 2026-11-25
    until the timeline under the image took its place on 2026-11-30),
    "3. Apply a filter" (None, Grain, Pixel and the filter's Strength),
    "4. Export" (Format and the Export button, Export video under it
    from 2026-11-25 until motion was hidden on 2026-12-01, and since
    2026-11-17 Share last). Each step's title folds
    the step open and shut, with a chevron at its right; every step is
    open when the page loads (owner, 2026-11-17 2:43 PM: "can we make the
    numbered sections expandable/collapsable/?"). The step titles are
    14px (owner, 2026-11-18: "make the numbered list text slightly
    larger"). Step 4 is one card like the other steps, with Format, Export,
    Export video while motion shows, and Share inside it as rows of the same height as Shuffle and the color
    sliders, inset and spaced like them (owner, 2026-11-18 2:23 PM: "these
    dont seem like they are one unit and the height o fthe dropdown is
    larger. make consistent with the rest of the components"). It replaces
    the 2:15 PM version, three rows 4px apart with no card (owner, 2:15 PM:
    "can you lessen the paddign here so these feel like one module"). His
    2:23 PM screenshot still showed the layout from before 2:15 PM. The
    open Format list is as wide as the card.
  - Color is the biggest piece of feedback: the pack's colors aren't
    represented properly. Build a simple control that changes the
    percentage of each pack color in the picture (a Meta Blue on/off
    toggle is asked for too). The picture must show those percentages,
    and the design stays the same. Contour shows more of the pack's
    colors, where light would naturally put them. By default Meta Blue
    is at least half of the picture and the pack's other colors share
    the rest evenly in 5% steps: Meta Blue 50% with White and Near-black
    at 25% each in Primary, 55% with 15% each in Bold, and 60% with 10%
    each in Elemental and Atmospheric (owner, 2026-11-24). From
    2026-11-09, 10:03 PM until then it was Meta Blue 50% and the other
    colors even (owner). Colors come first: every picture shows all of
    its pack's colors before the control goes into the panel (owner,
    2026-11-09, 10:01 PM). Meta Blue is never
    just a solid field behind the other colors: it carries light, with
    its own glow and gradients, and the other colors don't take all the
    attention (owner, 10:05 PM).
  - A history of recent backgrounds is wanted: build a first version and
    change it with the owner's feedback. It replaces the 2026-11-06 "no
    Back button" rule.
  - Type: a toggle that showed a sample headline over the preview was
    tried and removed by the owner on 2026-11-09. Don't bring it back
    unless the owner asks.
- Still in force from 2026-11-06 (owner): the filter's Strength slider
  keeps the key `density`; the engine's `intensity` input stays, at a
  fixed value, now that its slider is gone. With Pixel picked, the slider
  reads "Density": its low end gives bigger pixels and its high end
  smaller ones (owner, 2026-11-11: "for pixel strenght the slider is
  backwards bigger at the bottom. smaller at the top and relabel slider
  from strength to density"). Pixel's blocks take the pack color that
  covers most of each block, not a washed-out average, and come in three
  sizes on one grid: bigger where the picture is flat, smaller where the
  light or bands change. The design sets the sizes, so the color sliders
  never move them (owner, 2026-11-12, approving it side by side: "i like
  the right column"). A toggle named "Asymmetrical" under Density, shown
  only with Pixel, turns the three sizes on and off (owner, 2026-11-17
  11:43 AM: "also can we add in a button/toggle for asymmetrical pixel?",
  and 11:45 AM: "toggle on shows what we have currently, toggle off its
  just 1:1 square"). On, the default, draws the three sizes as before. Off
  makes every block one square cell of Density's size, on an even grid with
  lines on every cell edge, and the colors and lines follow the same rules.
  The link has `asymmetrical=off` only while it is off, so old links and
  history rows open with it on. Grain's slider still reads "Strength". Mood and the options
  under it are picked from small pictures and Filter from icons, each with its name, not dropdowns
  (Format is a dropdown since 2026-11-17, below); the pictures are fixed
  renders from `scripts/light/panel-pictures.mjs`, not live, in the Atmospheric pack
  whichever pack is picked. No free color pickers: Colors shows each pack
  as a strip of its exact hexes, and you pick a pack. The strips sat in two
  rows of two (owner, 2026-11-13: "can you make the color palettes 2 rows
  of 2?"), with Primary and Atmospheric on the top row and Elemental and
  Bold on the bottom row while a plain link still opens on Bold (owner,
  2026-12-11), until Toga stacked them in Toga's version on 2026-12-10
  (below), in that order: Primary, Atmospheric, Elemental, Bold. Every
  option's name
  shows under its picture or strip, and inside the Filter options. The
  Filter options are rectangles of equal width that fill their row
  (owner, 2026-11-11: "can we have these be rectangular so they split the
  space more evenly?"). A card's title has no value beside it, since the
  ring marks the pick.
- Format is a dropdown (owner, 2026-11-17 11:38 AM: "for sizes, lets
  change to a drop down and add in device sizes like iphone, android,
  ipad, etc etc. reference figma device size presets"). It lists 16:9,
  9:16, 1:1 and 4:5, exported at 4K as before, then Figma's device frames
  under Phone, Tablet and Desktop (`DEVICE_FRAMES` in
  `src/light/engine/frame.ts`). Each device option shows its name and
  Figma's frame size ("iPhone 16 · 393 × 852"); the closed dropdown shows
  the chosen format's name. Since 2026-11-17 12:16 PM (owner: "for
  resolutions can we add lil icons on the left that are a preview of each
  aspect ratio. also give the 16:9, 9:16, etc section a header") every
  option has a small rectangle on its left in its format's aspect ratio,
  the closed dropdown shows the chosen format's rectangle too, and the four
  ratios sit under the header "Aspect ratio". The dropdown is our own list
  (`src/tool/FormatPicker.tsx`), not a native select, since a native
  select can't show the icons. A device exports at the screen's pixels:
  phones at 3x Figma's frame, tablets and laptops at 2x, and the TV at 3x,
  which is 4K (3840 x 2160). The link names a device by its id
  (`format=iphone-16`), and old links (`format=16x9`) open as before. The
  preview draws every format with the format's exact aspect, so it
  matches the export also for devices whose shapes differ by under 1 %.
- Format has a custom size (stakeholders, 2026-11-23: "I think we should
  add device sizes as well for product teams. Maybe we add a custom size
  for those odd layouts?"; approved by the owner on 2026-11-24). The list
  ends with "Custom size" under the header "Custom". Picking it shows
  Width and Height fields in pixels under Format in the step 4 card, rows
  of the same height as the others, starting at the size of the frame
  shown. Each side is 64 to 3840 px in whole pixels, and the long side is
  at most 4 times the short side: at 5 to 1 Contour's rim gets a blot of
  light and Sunrise's colors meet through brown
  (`scripts/light/custom-sizes.mjs`). A field takes what is typed on
  Enter or when it loses focus, as the nearest side it can be; an empty
  field, or text that isn't a number, goes back to the side it had; the
  arrow keys move a side by a pixel, 10 with Shift. The closed dropdown
  reads "Custom size" with an icon in the size's shape, since the fields
  under it show the size. The link is `format=custom&size=1200x628`, and
  old links open as before. History rows and Share keep the size, the
  history waits while a field has focus so a typed size makes one entry,
  and the export file is named by the size
  (`sunset.merged-bold-1200x628-seed1.jpg`).
- Share sits under Export (owner, 2026-11-17 11:38 AM: "below export put
  another button called "Share" which just copies the link with a little
  toast that says link copied"). It copies the link to what the panel
  shows: the page's address with the state's query, built when Share is
  pressed. A toast then reads "Link copied" for about 2 seconds, or
  "Couldn't copy link" when the browser blocks copying.
- Contour and Sunrise have three picture options under the Mood tiles,
  with Shuffle under them (stakeholders, 2026-11-23: "Right now, to get
  different positions of Sunrise, Contour, and Rush, you have to press
  Shuffle and it feels like a slot machine"; owner, 2026-11-24: "we'll
  want to add in 3 options for shapes, not sure what those would be
  right now, so lets add in 3 others and keep shuffle for now.
  eventually we'll remove the shuffle button but just so we don't pull
  out any valuable shapes"). Their title reads "Shape" in Contour and
  "Position" in Sunrise; Rush has only Shuffle. Each option is a seed the
  tool already draws and, in Sunrise, a dragged line (`MOOD_CHOICES` in
  `src/tool/moodChoices.ts`); a Contour option clears a dragged line. An
  option's ring shows while the picture has its seed and line, so Shuffle
  or a drag takes the ring away, and a link with that seed and line opens
  with it. There is no new link parameter. The options are placeholders
  until the stakeholders give the final three: Contour's Bend (seed 12),
  Horizon (seed 8) and Wash (seed 27), each with one lit edge at 16:9,
  and Sunrise's Rise (seed 5, lit from the bottom), Corner (seed 4, a
  line from the bottom left corner to the top right) and Side (seed 11, a
  line from the right edge to the left). They follow the Contour presets
  tried and rolled back on 2026-11-17: ten tiles of Figma crops of the
  Meta symbol and the rounded square in place of Shuffle, which the owner
  found boxy and blurred next to the seed layouts ("this looks very
  rectangular, and the shapes all look blurry compared to what we had").
  Keep Shuffle until the owner asks to remove it.
- Premade color pairs sit between the pack strips and the color sliders
  in step 1, under the title "Combination" (Toga, 2026-12-10, in Toga's
  version: "add another module that includes a few premade color pairs",
  "Blue and teal", "Yellow and orange", "blue and yellow"; "We're trying
  to simplify the choices people make": pick a pack, pick a premade
  combination, then "make very minor adjustments" with the sliders). The
  tiles are "All colors", which sets the pack's default mix, then three
  pairs; Bold and Elemental have only the three pairs (Toga, 2026-12-10:
  "Remove All colors option from Bold and Elemental"), so there nothing
  is ringed while every color is on, and the sliders under Refine are the
  way back to more than two colors. A pack starts on its first option
  (Toga, 2026-12-10: "All colors for bold should never occur", "For each
  color pack, make the first combination the default combination to
  show"): picking a pack sets its first option's mix, the first pair in
  Bold and Elemental and "All colors" in Primary and Atmospheric, and a
  plain link opens on Bold's first pair (`startMix` in
  `src/tool/colorPairs.ts`, `openingState` in `src/tool/state.ts`). In
  Toga's version this replaces a new pack keeping Meta Blue's share. A
  link that names a pack without `mix=` still opens on the pack's default
  mix, so links made before keep their picture, and the MCP server's
  links are unchanged; in Bold and Elemental every color can still be on
  through those links or the sliders under Refine. Each option is a circle split top
  to bottom into equal parts, one for each of its colors, with its name
  centered under it, three to a row (Toga, 2026-12-10, with a sketch of
  two rows of three circles in two halves: "actually lets arrange it like
  this"); the circle takes the ring (`COLOR_PAIRS` in
  `src/tool/colorPairs.ts`, `PairPicker` in `src/tool/panelPickers.tsx`).
  The sketch's name, "Combo 1", was taken as a placeholder, so the options
  keep their color names, and its six circles were taken as a layout, not
  a count: each pack still has three pairs. Earlier the same day the
  options were strips with their names under them, then rows with the name
  at the left and a small circle at the right. Everything in the Colors card is stacked
  (Toga, 2026-12-10: "all the colors in the color module need to be
  stacked, and similarly, all the labels for each color need to be under
  the color, swatches, and left-aligned", with "a subtle, tasteful line
  divider between the colors section and the combination section"): the
  pack strips are one to a row, with a thin line over "Combination". Each
  pack's name is at the left of its strip, the names in one column, and
  the strip has round ends (Toga, 2026-12-10, with a sketch of names
  beside pill-shaped bars: "Lets arrange the main color choices like this
  to save space"); before that the names were under the strips. No
  title shows over the pack strips (Toga, 2026-12-10: "remove the label
  'colors'"), and the card's info icon, which sat at the right of that
  title (owner, 2026-11-12), is at the right of "Combination". The Mood
  tiles and the Filter options have no title over them either (Toga,
  2026-12-10: "Remove the 'filter' label and remove the 'mood' label");
  "Position", "Shape" and "Combination" keep theirs. The combinations
  were stacked too until the circles took three to a row. In Toga's
  version this replaces the pack strips' two rows of two (owner,
  2026-11-13). A version with the combinations' names beside their strips
  was turned down the same day ("Okay, but no"). Picking a pair turns the
  pack's other colors off and sets the two at the pair's percents. A
  pair's ring shows while exactly its two colors are on, whatever their
  percents, so it stays through slider moves; "All colors" is ringed
  while every color is on, and nothing is ringed otherwise. There is no
  new link parameter: a link keeps a pair as its `mix=`. Bold's pairs are
  the three Toga named (teal is the pack's Cyan): Meta Blue 60 with Cyan
  40, Yellow 50 with Orange-red 50, Meta Blue 60 with Yellow 40. Bold
  has a fourth option of three colors, "Blue, Cyan & Yellow" (Toga,
  2026-12-10: "Add this combination to the bold color pack: blue, teal,
  yellow", "a three-way circle"), at Meta Blue 50, Cyan 25 and Yellow 25,
  a guess. A circle of three or more colors is cut into equal wedges
  from its center, the first at the top (`circleFill`), so "All colors"
  in Primary and Atmospheric is wedges too; two colors stay halves side
  by side. The
  other packs' pairs and every percent are first guesses that Toga has
  not reviewed. In light mode a pair with White or Ice still sets the
  panel's mix, but the picture leaves the ground out and brings another
  color back, so the sliders then show colors the ringed pair doesn't
  name; this is not solved.
- The panel's layout follows Toga's Figma frame "Select" (file
  CVBJn9E9ZW58Gn5yHgm80x, node 4:334; Toga, 2026-12-10: "we generally
  want the type to be smaller", "a lot more padding and spacing, as
  things feel a bit cramped", "use this Figma frame as an example").
  The rules are the last block of `src/styles/tool.css`. The pack strips
  and the Mood pictures sit on the panel itself, not in a card. Each
  pack strip is as wide as the column and 20px high, its name centered
  under it at 9px, and the chosen one has a 1px ring 5px out; this
  replaces the names at the left of the strips. A card with 17px corners
  holds "Combinations" (title centered, names at 9px) and the row that
  shows the sliders, now reading "Adjust the combination" in place of
  "Refine". The Mood pictures are 110px high, taller than wide. A second
  card holds "Pick a shape" or "Pick a position" (in place of "Shape"
  and "Position"; the MCP server's words are unchanged) and Shuffle.
  Buttons in a card are 33px high with 10px corners. A thin line parts
  the steps, 30px under one and 22px over the next title. The frame's
  names under the circles are 8px; the tool uses 9px. The frame draws
  the shape options as circles and has no steps 3 and 4; the tool keeps
  the option pictures and gives steps 3 and 4 the same cards, buttons
  and spacing. The panel is taller than before and scrolls in a short
  window; the rules that made it smaller in a short window no longer
  change the spacing.
- `FORK_CHANGES.md` at the top of the repo lists every way Toga's version
  differs from the owner's build, written for the owner's AI to read
  (Toga, 2026-12-11: "Are you keeping track of the changes and
  deviations we're making from the Eric build? If not, can you start
  doing that and then documenting it in a way that would be simple for
  his AI to understand?"). Every change to Toga's version adds or edits
  its entry there in the same commit: what the user sees, why, the
  files, whether the owner's picture code is touched, and any owner
  rule it departs from. When the owner's newer work is merged in, the
  commit it compares against is updated.
- Toga's version was restarted on the owner's build of 2026-12-11
  (upstream `awe` 72fea63: the new Sunrise from blurred crops of the
  Meta symbol, the Saffron hexes and pair rules, four Sunrise positions,
  the ruler timeline) with Toga's panel on top (Toga, 2026-12-11: "I
  want to take his newest build with all his new rules, but then I want
  to implement the UI changes that we've been working on", "I'm totally
  okay to archive this current version"). The version before it is at
  tag `toga-v1-2026-12-11` and branch `archive/toga-v1` on the fork.
  Kept from Toga's version: the panel layout, the combinations, the
  hidden sliders with their switches, one color alone, "Randomized
  Position" and the sample headline. Taken out: the four Sunrise picture
  rules in the bullets below marked "(taken out 2026-12-11)", which
  acted on the old Sunrise color code. Don't bring them back unless Toga
  asks; if the new Sunrise goes muddy, fix it in the owner's new code
  (`src/light/color/sunsetStage.ts`). The pack strips stack in the
  owner's new order: Primary, Atmospheric, Elemental, Bold. Bold's
  "Blue & Yellow" is a pair Saffron disallows (Meta Blue next to
  Yellow); it stays because Toga named it. Atmospheric's "Blue & Slate",
  a guess that Saffron disallows, became "Blue & Steel".
  `scripts/light/combo-sheet.mjs` renders every combination in each
  mood.
- Rush's bright whites are held down a little (Toga, 2026-12-11, with a
  picture of the white headline over a white band: "for Rush, can we
  clamp the whites, the bright whites, a little bit? When using it with
  white type, it's not legible"). Rush's brightest light stops at a
  light shade of its colors instead of white (`CLAMP_TOP`, 0.86 as the
  cube root of luminance, in `src/light/color/stageGlsl.ts`; `uMixClamp`
  in `src/light/color/stage.ts`): the bright half of the light moves
  down, most at the top and none under the middle, and the thin bright
  lines level off just over the top. In every pack, not in light mode,
  and Sunrise and Contour draw as before.
  `scripts/light/rush-type-sheet.mjs` renders Rush with the headline on.
- "Rush Part Two" is a fourth mood, an experiment next to Rush (Toga,
  2026-12-11: "for experimentation purposes, can you please create
  another mood called 'Rush Part Two'? With that, please explore this
  new one-point perspective 'Rush' we've been talking about"; before
  that, of Rush: "Rush is basically supposed to be like a motion blur
  effect, like going 200 mph. I don't know if this is really working,
  especially when we add a bunch of different colors"). Rush is
  unchanged. The code ids are mood `rush2` and look `rush.point`
  (`src/light/recipes/rush/point.ts`, `src/light/color/rushPointStage.ts`).
  - Second version, the same day (Toga, with a photo of soft, out-of-focus
    patches of color smeared by motion, with tapered ends, deep shadows
    and a cream highlight: "not quite. can we try and get it closer to
    this?"). The first version drew clean wedges from the point with
    thin bright lines; it is commit e94249d. The photo is a visual
    target only.
  - The picture is soft patches of the pack's colors, smeared along the
    rays to one vanishing point, with tapered ends where a patch stops.
    The colors keep an overall order across the frame, in the pack's
    allowed order (Saffron), and each covers its slider share of the
    frame. Neighbours blend straight into each other, wider in the
    shadows and tighter in the light.
  - A second layer of patches, smeared the same way, moves a color
    through its own shades. Meta Blue and the dark colors go deep (Meta
    Blue to navy); the light colors barely darken, so a shadow in
    Yellow is still yellow and Orange-red is not drawn as brown. The
    palest a patch goes is a light shade of its color, not white,
    unless the pack's White or Ice is on.
  - Without a dragged line the point sits well outside the frame (0.3
    to 0.8 of the short side past it), at one of eight places by seed
    (the four corners and the middles of the four sides), so the rays
    cross the frame as gentle arcs and "Randomized Position" moves
    them. A dragged line starts at the point and aims at the pack's
    other colors, with Meta Blue round them; a longer line gives longer
    tapered ends. With the point inside the frame a soft glow in a
    light shade of the lightest color covers the place where the rays
    meet; this view is busier and less like the photo.
  - One or two white streaks and one or two shadows run along the
    rays (Toga, 2026-12-11: "Can you add a streak or two of white and
    dark streaks to the rush pt2"). The seed sets how many and where,
    so "Randomized Position" moves them, and the pack and the sliders
    don't. Each is strongest for part of its length and fades toward
    the point. A white streak has a thin core and a faint wider edge.
    It is a very light tint of the color under it (pale blue over Meta
    Blue, cream over Yellow), not pure white: it goes 60% of the way
    from that color's pale shade to white (Toga, 2026-12-11: "can you
    dim the white streaks a little so its not pure white";
    `STREAK_WHITE_SHARE`). Before that it went 92% of the way. A white
    streak that crosses the sample headline makes those letters a
    little harder to read. With the point dragged into the frame each
    streak and shadow keeps to one side of the line (`streaks` in
    `src/light/recipes/rush/point.ts`; `uRpWhite`, `uRpShadow` in
    `src/light/color/rushPointStage.ts`).
  - The dark streaks are shadows (Toga, 2026-12-11: "make the black
    streaks feel more like a shadow than just a black streak. I think
    that's actually one of the things that the original Rush did
    pretty well: giving the rush feeling a little bit of depth"). In
    Rush the dark is wide and soft, sits beside a firm bright edge,
    and is a deep shade of the band's own color; the shadows here
    follow that.
    - A shadow has one firm edge and fades out slowly to its other
      side, about six times as far, so it reads as the shade beside a
      fold. The seed picks which side it falls to. It is two to three
      times as wide as the dark streak was.
    - Just outside the firm edge the color goes a little paler, like
      light on the fold's edge (`SHADOW_EDGE`, `SHADOW_REACH`,
      `SHADOW_RIM` in `point.ts`).
    - A shadow takes each color it falls on to a deeper shade of that
      color, along the color's ramp: Meta Blue to navy, Orange-red to a
      deep red, Cyan to a teal blue, Yellow to gold. A light color goes
      less deep than a dark one, so Yellow is never olive or brown
      (`SHADOW_UNDER`, `SHADOW_UNDER_LIGHT` in `rushPointStage.ts`).
      Before, a dark streak went to one very deep shade of the darkest
      color that was on and faded out over the light colors.
    - Under a shadow two colors blend over less than half the usual
      width, since colors far apart in hue (Cyan and Yellow) meet
      through a dull shade there. A thin dull line can still show
      where they meet.
    - A shadow is a shade of the color under it, so it counts toward
      that color's share. With all of a pack's colors on, a seed with
      two shadows over Meta Blue is mostly navy.
    - Light mode is still the first pass: a shadow there is a little
      under the color's own swatch.
  - The photo's grain is the Grain filter in step 3; it is not drawn
    into the mood.
  - Changing the pack keeps the point and the patches; the sliders
    change only how much of the frame each color covers.
  - It works with the filters, the formats, Export, Export video and
    the timeline (the tapered ends grow along the line). Light mode is a
    first pass: each color is drawn halfway to White or Ice.
  - The MCP server does not offer it. Its panel picture is
    `public/panel/rush-point.webp`, and a long name under a mood picture
    now wraps to a second line. `scripts/light/rush2-sheet.mjs` renders
    its sheets (`--set packs`, `seeds`, `tall`, `formats`, `type`,
    `drags`).
  - Not decided: whether it replaces Rush, its name, and the point's
    default places.
- The card over the circles is titled "Color mix", not "Combinations",
  and the row that shows the sliders reads "Adjust the color mix" (Toga,
  2026-12-11: "Change 'combinations' to 'color mix'"; the row's wording
  was changed to match and Toga did not ask for it). Notes here and the
  code still say combination and pair.
- Elemental has a fourth combination, "Sand & Blue" (Toga, 2026-12-11:
  "To the elemental palette, can we add sand to blue, as a color
  combination as well?"). Sand is the pack's Tan. It sets Tan 50 and
  Meta Blue 50, a guess. Saffron disallows Tan next to Meta Blue; it is
  in because Toga asked for it.
- Elemental has a fifth combination of three colors, "Sand, Blue &
  Lime" (Toga, 2026-12-11: "add sand, blue, and lime as a combination"),
  at Tan 35, Meta Blue 40 and Lime 25, a guess.
- Elemental has a sixth combination, "Sand, Blue & Plum" (Toga,
  2026-12-11: "also add tan, blue, plum as a combo"), at Tan 35, Meta
  Blue 40 and Plum 25, a guess. Saffron disallows Tan next to Meta Blue
  and next to Plum, so no order of these three avoids a disallowed pair.
- Elemental has a seventh option of four colors, "Sand, Lime, Blue &
  Plum" (Toga, 2026-12-11, with a picture of the sliders: "add this as a
  default too"), at Tan 20, Lime 20, Meta Blue 35 and Plum 25 with
  Forest off, the percents in the picture. "Default" was taken to mean a
  premade option; the pack still starts on its first option.
- Meta Blue is the first color in every pack strip, then the pack's
  other colors in the pack's order (Toga, 2026-12-11: "for all the color
  pack colors, blue should be the first color in each of those strips").
  Only the strips changed: the pictures, the sliders and the combination
  circles keep their orders (`PackPicker` in
  `src/tool/panelPickers.tsx`).
- (taken out 2026-12-11) Sunrise with exactly two colors on is two zones, one per color (Toga,
  2026-12-10: "the shadow shouldn't be a different hue. We shouldn't be
  creating green, sand, green. It should just be creating sand, green",
  with a picture of Tan over a brown and black ground). The dim ground
  by the light stays with the color at the drag's start, in its own
  darker shades down to black (brown under Tan, deep red under
  Orange-red, navy under Meta Blue), where before it went to the far
  color (dark green under Tan with Lime). In Toga's version this
  replaces, for two colors, the rule that a start color's deep shade
  never fills the dim ground by the light. A start color with no hue
  (White, Ice) would only go grey there, so its ground keeps the far
  color. Three or more colors, Contour and Rush draw as before
  (`bandShares` in `src/light/color/stageCarry.ts`;
  `scripts/light/two-color-sheet.mjs` renders the before-and-after
  sheet).
- The Shuffle button reads "Randomized Position" in every mood (Toga,
  2026-12-10: "Change the shuffle button label to be 'Randomized
  Position'"). It does what Shuffle did; the notes here and the code
  still call it Shuffle.
- Each color slider has a switch at its right that turns the color off
  and on (Toga, 2026-12-10: "next to each color in the adjust
  combination section, I'd like to be able to quickly turn a color on
  and off"). Off is 0%; on brings back the share the color had when it
  was switched off, or its share in the default mix. A switch can't turn
  the last color off, and in light mode White's or Ice's switch is locked
  like its row (`src/tool/MixControl.tsx`).
- One color alone is allowed in Toga's version (Toga, 2026-12-10: "having
  the option to just pick one single color, but giving it all the
  treatments", "If I just picked Meta Blue, then it should really just
  give me one single hue, but tonal"). The switches go down to one color,
  which then has 100%; its slider stays at 100% until another color is
  switched on, and the sliders alone still keep two colors on. The link
  is `mix=meta-blue:100`. The color stage needed no change: one color
  draws in its own lighter and darker shades in every mood. White alone
  draws grey-blue and Primary's Near-black alone draws blue, from their
  ramps. This replaces, in Toga's version, the owner's removal of one
  color at 100% on 2026-11-17 ("mmm i dont like just one color"), which
  was one color mixed with white. The MCP server still asks for two
  colors. `scripts/light/one-color-sheet.mjs` renders every color alone
  in each mood.
- (taken out 2026-12-11) Sunrise pictures with one or two colors on have softer shadows (Toga, 2026-12-10: "please soften the shadow effect, its really
  muddying the colors", then of Yellow with Orange-red going olive and
  maroon: "look at how muddy this is"). A light color drawn in dim light
  is a muddy shade: dark Yellow is olive and brown. So a color below its
  own swatch's light rises toward 0.8 of it, and its shadow is a deeper
  shade that still reads as the color (Yellow's a gold, Orange-red's a
  red, Meta Blue's a deep blue). The rise fades out toward black, and the
  dark colors, whose swatches are dark, barely move. It is Sunrise only
  (Toga, 2026-12-10: "Remember, we're focusing on Sunrise right now"):
  Rush and Contour draw as before, and in Contour the rise had turned
  the faint haze inside a rim into a blot of color. Until Toga says
  otherwise, picture changes in Toga's version go to Sunrise only. Three
  or more colors and light mode draw as before (`SOFTEN_FLOOR`,
  `SOFTEN_FROM` and `softenLight` in `src/light/color/stageGlsl.ts`,
  `uMixSoften` in `src/light/color/stage.ts`;
  `scripts/light/shadow-sheet.mjs` renders the sheet). A first version
  the same day raised all dim light by a fixed curve and left Yellow
  olive. In Toga's version this is an exception to the design's light and
  dark layout staying the same in every mix.
- (taken out 2026-12-11) Bold in Sunrise has most of its shadow taken out, with any number of
  colors on (Toga, 2026-12-11: "what if we removed 90% of the shadowing
  when it comes to using the bold palette? I would want the yellow and
  the orange to be more true to the hex value and not be so muddied up",
  "just on the bold palette colors", "we're specifically talking about
  Sunrise"). A Bold color below its own swatch's light rises 90% of the
  way to the swatch's light itself, so Yellow and Orange-red draw near
  their hexes where they were gold and deep red. The rise still fades
  out toward black, so the darkest ground keeps some dark. The other
  packs, Contour and Rush draw as before (`SOFTEN_BOLD` in
  `src/light/color/stageGlsl.ts`, `uMixSoftenFloor` in
  `src/light/color/stage.ts`).
- (taken out 2026-12-11) Bold's Yellow has no shadow at all in Sunrise (Toga, 2026-12-11: "can
  we make a rule that whenever yellow is present in bold, it gets no
  shadow at all, so it's pure hex?"). Yellow is never drawn under its
  own swatch's light, in any Bold mix, and this rise does not fade out
  toward black. Light brighter than the swatch still draws as paler
  yellow and cream. Yellow alone is then a nearly flat yellow field.
  Bold's other colors keep the 90% rule above (`uMixSoftenFull` in
  `src/light/color/stage.ts` and `src/light/color/stageGlsl.ts`).
- A sample headline can be shown over the preview (Toga, 2026-12-11:
  "add a new feature that uses the font in the layout as a way to test
  whether a gradient is working with typography", "a lorem ipsum headline
  that's maybe 5 to 7 words long", "the option to position it either
  left-aligned or center-aligned with center text alignment"). A last
  step in the panel, "Test with a headline", has Off, Left and Center;
  Off is the default. The headline reads "Lorem ipsum dolor sit amet",
  five words, in Optimistic Medium, white, sized from the image so it
  keeps its place in every format. Left puts it at the image's upper
  left corner with left-aligned text, and Center at the image's middle
  with centered text (Toga, 2026-12-11, later: "a five-word lorem ipsum
  type headline that can be placed and locked to the upper left", "or
  center placed (center-aligned)", "the ability to turn that on and
  off"). It is always two lines, "Lorem ipsum" then "dolor sit
  amet." with the period (Toga, 2026-12-11: "break the headline like
  this"). Before that it had six words and Left sat at the middle of the
  image's height.
  It is on the preview only: not in the exports, the link or the
  history. In Toga's version this replaces the owner's removal of the
  sample headline toggle on 2026-11-09 (`HeadlinePicker` in
  `src/tool/panelPickers.tsx`, `src/tool/Preview.tsx`, `.tool-headline`
  in `src/styles/tool.css`).
- The color sliders sit under a row named "Refine" that shows and hides
  them (Toga, 2026-12-10: "make a show/hide for the sliders and call it
  'refine' for now"). They are hidden when the page loads, and the row
  keeps its state through pack and pair changes (`src/tool/Refine.tsx`).
  The Light mode toggle stays outside it, always shown for Primary and
  Atmospheric. The name is a working name.
- Motion: a timeline and a path (owner, 2026-11-30: "for motion i think
  we need a timeline and path", and "we can keep the path that was drawn
  for the bg"). They replace the Play row under Shuffle that the owner
  chose on 2026-11-25 with Export video, after watching clips of the line
  growing (`scripts/light/motion.mjs` and `prototypes/motion/README.md`
  on branch agent/motion-clips; "in the tool how do i play with
  motion?"). The path is the line drawn on the background, the drag line
  that sets the light. While none is drawn it is the mood's default line,
  from the seed's own light along the seed's own way (Sunrise up its sky
  past the far corner, Contour straight out from its edge, Rush along its
  own run). Contour's line starts at the light and runs at right angles
  to the edge, to the side its glow is on and away from the dark side,
  0.6 of the short side long, so the light rises from the edge instead
  of sliding along it (owner, 2026-12-06 9:41 AM, of the line he calls
  the tangent: "i feel like the tangent line should be more like this so
  it feels like its rising than parallel across the surface if that
  makes sense?"). A longer line lit the far sky of a tall frame in a
  second color. A wash keeps its line along the edge, toward the side
  with more of the frame: it lights both sides of its edge, and a line
  out from it lit one side and darkened the other. With the line kept at
  the end of the timeline, some seeds light less of the edge than their
  still with no line drawn (seeds 1 and 3 in
  `artifacts/motion-work/contour-rising.jpg`). The timeline and Export video
  both grow the light's line along the path from 5% of it to the whole
  path in 4 s, eased in and out (cubic-bezier 0.42, 0, 0.58, 1), then
  hold the whole path for 1 s: 5 s in all. The line keeps the path's
  start and exact direction, not rounded to the 0.001 steps. A pre-pass
  draws the light at 49 lengths, 160 px wide and without the color stage,
  and times the line so the picture changes along the ease: in Sunrise
  the line grows fast at first, since the picture changes only once its
  end is past about 0.6 of the frame from the light (`src/tool/motion.ts`,
  `src/tool/motionPace.ts`, `src/tool/motionTimeline.ts`).
  - Motion is on in the live tool again since 2026-12-06 6:07 PM (owner:
    "yeah turn on"), with the timeline as it is now, across the preview
    with the play and pause button alone, and Contour's path rising from
    the edge (`SHOW_MOTION` in `src/tool/motion.ts` is true). It was
    hidden from 2026-12-01 (owner, 3:53 PM: "lets hid the motion for
    now"); with `SHOW_MOTION` false the timeline, the path it draws and
    Export video don't show, the pre-pass doesn't run, and the Share toast
    is back between the preview and the history.
  - The timeline is one row directly under the image, above the history,
    across the preview's width within the stage's 32 px margin, whatever
    the image's shape (`src/tool/Timeline.tsx`, `src/styles/timeline.css`;
    owner, 2026-12-03 4:38 PM: "it bothers me the timeline doesnt expand
    the window width. feels kinda clunky to have the duration and play
    button flanking"). At its left is the play and pause button alone, a
    28 px square with the track's background and radius, and the track,
    drawn like DialKit's sliders, fills the rest of the row; its playhead
    can be pressed or dragged. There is no time readout (owner,
    2026-12-06 9:40 AM: "i think just play pause button"); the track gives
    screen readers the time as its value ("1.2 s"). Before that, the play
    button and the time ("1.2 s / 5.0 s") were one box (owner, 2026-12-03
    about 4:55 PM: "single row but make the play and timecode feel more
    like one component. right now it looks like its too separate"), and a
    layout with the track on a row of its own above them was shown on
    2026-12-03 and not picked. The playhead starts at the end, which is
    the picture as drawn. Play at the end starts from 0 s, Pause keeps the
    time and Play goes on from it, and playing stops at the end. Dragging
    the playhead shows that moment, in the preview's fast frames while it
    moves and a settled frame after the release. The arrow keys move it
    0.1 s (1 s with Shift), Home and End go to the start and the end, and
    Space plays and pauses. Using the timeline hides the drag hint.
  - While the playhead plays, is dragged or stands before the end, the
    preview draws the path as it draws a dragged line, a dot at its
    start and an arrowhead at its end, with a ring where the light's line
    ends at that moment. At the end the path hides.
  - A new drag on the preview sets a new path and puts the playhead at
    the end. Any other change to what the link holds (the pack, the mix,
    the seed or Shuffle, a mood option, the filter, the format, a step
    through the history) also puts it at the end, and the path stays
    where the tool keeps the line: a new mood still clears a dragged
    line, as before, so the path is then that mood's default line. The
    image export and Export video pause the playhead where it is.
  - Using the timeline with no line drawn keeps the default line as the
    line, as if it had been dragged, so the end of the timeline is the
    picture that Export, Export video and Share give. The link has no new
    parameter, and the playhead isn't saved.
  - The pre-pass for a path runs when the timeline is first used, when
    the pointer or the focus comes to the timeline, and half a second
    after the preview settles, so it is mostly done before the first use
    (about 0.3 to 0.8 s, and at once for a path the tool has had). Until
    it is, Play holds at 0 s and a dragged playhead moves the line evenly
    along the ease.
  - The Share toast sits just above the image's bottom edge since
    2026-11-30, as the timeline takes the place under the image.
  - Export video is a row under Export. It renders the timeline's motion
    along the path offscreen, 30 fps: 4 s of growth, then 1 s of the full
    line, 150 frames, each frame the timeline's moment at its time, at 2x
    like the image export, in the export's shape with its long side at
    1920 px. 4K would take about three times as long, and
    H.264 can't hold 1:1 or 4:5 at 4K below level 6. It encodes H.264
    with the browser's VideoEncoder, at constant quality (quantizer 10)
    where the encoder takes it, writes an MP4 with mediabunny (MPL-2.0),
    and downloads it under the image export's name with .mp4. While it
    runs the row is a bar reading "Exporting…" and the percent, with
    Cancel beside it; a failure reads "Couldn't export video" for 3
    seconds. On an M4 Pro a 1080p clip takes 7 to 14 s and is 2 to 5 MB
    (10 MB with Grain). Long dark gradients show faint steps once their
    contrast is raised, since 8-bit H.264 smooths away their dither.
  - Reveal smoothness (owner, 2026-12-06: "animation needs a lot of love.
    reveal is super jittery"): while drawing a motion frame before the
    end of the path, the color stage anchors its color placement and
    orientation to the full-path end frame (`anchorDrag` in
    `src/tool/toolScene.ts`, `src/light/color/stage.ts`,
    `src/light/color/stageCarry.ts`), and `motionPace.ts` uses monotone
    cubic Hermite interpolation between pre-pass knots so speed changes
    smoothly instead of stepping.
  - Timeline redesign (owner, 2026-12-09, 2026-12-10 and 2026-12-11:
    "make the timeline look more like a timeline instead of slider",
    inline duration box rather than a dropdown, no keyframe handles so
    changing duration rescales the timeline, and "remove loop control
    and dont need this black styling of the timeline"): a compact 36 px
    row matching DialKit's dark controls (no outer card border or black
    recessed trough) with Play/Pause on the left, a single horizontal
    ruler track with whole-second labels, sub-second ticks, and a
    vertical playhead needle in the center, and an inline numeric
    duration box on the right (`5 s` by default, `1`–`30 s`). Changing
    duration updates the ruler timescale, playback, and Export video
    (`round(duration * 30)` frames, keeping the 80% growth / 20% hold
    ratio: `4 s` + `1 s` at `5 s`).
  - `scripts/light/motion-check.mjs` drives the timeline and Export video
    in Chrome and checks them; it needs `SHOW_MOTION` on.
- Brief: `docs/light/BRIEF.md`. Roadmap: `docs/light/ROADMAP.md`.

## MCP server (owner, 2026-12-03)

- The owner asked "how do we make an mcp for this?" and picked the
  hosted version that returns share links, for teammates without the
  repo. `/api/mcp` (`src/app/api/mcp/route.ts`, `src/mcp/`) serves MCP
  over Streamable HTTP with `mcp-handler`, in production too, unlike the
  other API routes.
- Its tools return links, not images: Vercel's functions have no GPU and
  the engine is WebGL, so the browser draws the picture and Export
  downloads it. `list_background_options` lists the moods and their
  options, the packs with their hexes and default mixes, the formats and
  the filters. `make_background_link` takes the panel's settings, or a
  link to change, and `read_background_link` lists what a link shows.
- `makeLink` sets the state the way the panel does: mixes on 5% steps,
  at most 90% per color and at least two colors on, a new pack keeps
  Meta Blue's share (`mixForPack`), a new mood drops the line, and light
  mode sets White or Ice to 0%. Leaving out seed and option gives a
  random seed, like Shuffle. The link is the query `toQuery` writes, as
  Share does, on the host the request came to, and the reply lists
  anything it changed from the request.
- Production (mbs-bgtool.vercel.app) deploys from the `awe` branch.
  Pushes to `staging` make preview deployments behind the Vercel login,
  which MCP clients can't get through (GitHub's deployment records,
  2026-12-03).
- Upgraded on 2026-12-06 to serve `/mcp` (`src/app/mcp/route.ts`, with
  `/api/mcp` kept as an alias) with typed input and output schemas for
  three tools: `get_background_options`, `preview_backgrounds`, and
  `export_background`.
  - Share URLs are parsed locally with strict origin checking
    (`readShareUrl`), revisions report `changedSettings` via
    `diffStates`, and invalid packs or mood/filter-specific controls
    return actionable errors with valid alternatives.
  - Headless Chromium (`src/mcp/renderer.ts` loading
    `src/app/mcp/render/page.tsx`) reuses `parseQuery`, `toolScene`,
    `LightRenderer`, and `exportPreset` (local Chrome Metal GPU on macOS,
    `@sparticuz/chromium` with SwiftShader WebGL2 on Vercel/Linux). If
    the runtime blocks rendering, `preview_backgrounds` reports the
    blocked dependency while keeping Share-link generation working.
  - `preview_backgrounds` supports `vary` / explicit `variants` and
    `artDirection` (WCAG contrast checks in the requested region via
    `src/mcp/artDirection.ts` and optional preview-only headline text
    drawn with `OptimisticVF.ttf`, never added to Share URLs, the web
    editor UI, or exported JPEGs).
  - `export_background` uploads clean full-resolution JPEGs to Vercel
    Blob (`@vercel/blob` when `BLOB_READ_WRITE_TOKEN` or `BLOB_STORE_ID`
    is set; `.mcp-exports/` + `/api/mcp/download/[file]` locally).
  - `scripts/mcp/verify.mjs` (`npm run mcp:verify`) runs the end-to-end
    MCP client sequence and compares exported JPEGs with browser editor
    exports.
- Opening `/mcp` or `/api/mcp` in a browser (`Accept: text/html`,
  without `text/event-stream` or `application/json`) shows a dark setup
  page with the `/mcp` endpoint URL, Cursor setup JSON, Copy buttons,
  and the three tools (`src/mcp/landingPage.ts`, owner 2026-12-06),
  while non-HTML `GET` and all `POST` requests still go to `mcp-handler`.

## This is a RASTER tool (owner directive)

- This is a raster graphics background creator. There is no need for
  vector/SVG output, vector-crisp purity, or designs constrained to
  vector-friendly primitives — do not bake that in.
- Per-pixel and per-cell raster effects (dithers, grain, halftones,
  pixel textures) are the native medium and are preferred.

## Plain language only (owner directive)

- No poetic or marketing phrasing anywhere: chat replies, commit
  messages, comments, docs, UI copy. Say what the code does in plain
  words ("old saves get the new colors when the page loads", not
  "sessions self-heal").

## No status badges or explanatory chrome (owner directive)

- Never add passive UI labels, status badges, or explanatory meta text
  ("Custom mix", "Generic previews", "Relative weight", and the like).
  If it isn't a control or a value the user acts on, leave it out.
- One exception, asked for by the owner on 2026-11-04: the hint "Drag to
  reposition the gradient" in the middle of the preview, shown until the
  first drag (`src/tool/Preview.tsx`, `src/tool/Tool.tsx`). Keep it. Since
  2026-11-06 it shows on every page load, not once per browser (owner).
  Since 2026-11-09 using any control in the panel (pressing or clicking
  it, or a key that changes it) also hides it (owner).
- A second exception, asked for by the owner on 2026-11-09: the numbered
  step titles in the panel ("1. Pick a color pack" and the others).
- A third exception, asked for by the owner on 2026-11-12: an "i in a
  circle" at the right of the Colors card's title, with a hover tooltip
  that links to documentation ("can we add a little information icon (i
  in a circle) right aligned inline with colors that links to
  documentation – should be like a hover tool tip"). Until the owner gives
  the URL (`COLORS_DOC_URL` in `src/tool/panelPickers.tsx`), the tooltip
  only reads "documentation link here" (owner: "just a "documentation link
  here""), and that text becomes the link once the URL is set.
- A fourth exception, asked for by the owner on 2026-11-17: the toast
  after Share, which reads "Link copied" for about 2 seconds (owner: "a
  little toast that says link copied"), or "Couldn't copy link" when the
  browser blocks copying (`src/tool/Tool.tsx`, `src/tool/share.ts`).
