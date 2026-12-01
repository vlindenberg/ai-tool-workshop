---
name: My wardrobe
description: A personal wardrobe kept as a designer's sketchbook, with the closet filed in an archive grid.
colors:
  paper: "#fdfdfb"
  ink: "#171717"
  ink-soft: "#3a3a3a"
  pencil: "#666666"
  pencil-faint: "#b9b9b6"
  rule: "#e7e6e1"
  die-cut-white: "#ffffff"
  tape: "rgba(226, 222, 208, 0.78)"
  tape-edge: "rgba(0, 0, 0, 0.07)"
  danger: "#a3261b"
typography:
  display:
    fontFamily: "Nanum Pen Script, Hanken Grotesk, cursive"
    fontSize: "clamp(3.5rem, 7vw, 5.5rem)"
    fontWeight: 400
    lineHeight: 0.8
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Nanum Pen Script, Hanken Grotesk, cursive"
    fontSize: "clamp(1.875rem, 7vw, 2.25rem)"
    fontWeight: 400
    lineHeight: 1
  annotation:
    fontFamily: "Nanum Pen Script, Hanken Grotesk, cursive"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1
  title:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
  body:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
  label-sm:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  caption:
    fontFamily: "Hanken Grotesk, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
rounded:
  focus: "3px"
  control: "4px"
  dock: "6px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "64px"
components:
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  button-ink-hover:
    backgroundColor: "#000000"
    textColor: "{colors.paper}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 24px"
    height: "44px"
  button-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "40px"
  text-button:
    textColor: "{colors.ink}"
    padding: "6px 2px"
  tab:
    textColor: "{colors.pencil}"
    padding: "8px 12px 12px"
  tab-selected:
    textColor: "{colors.ink}"
  archive-cell:
    backgroundColor: "{colors.rule}"
    rounded: "0"
  field-input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.headline}"
    padding: "6px 0"
  nav-link:
    textColor: "{colors.pencil}"
    typography: "{typography.title}"
    padding: "6px 0"
  nav-link-current:
    textColor: "{colors.ink}"
  segmented:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.control}"
    padding: "6px 16px"
  segmented-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  occasion:
    backgroundColor: "transparent"
    textColor: "{colors.ink-soft}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.control}"
    padding: "6px 12px"
    height: "34px"
  occasion-pressed:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
  folder-sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 16px 16px"
    width: "260px"
  swing-tag:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "0"
    padding: "12px 16px 12px 36px"
    width: "220px"
  look-frame:
    backgroundColor: "{colors.paper}"
    rounded: "0"
    padding: "12px 8px 8px"
  monogram-sm:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "0"
    size: "34px"
  monogram-lg:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "0"
    size: "88px"
  dock:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.dock}"
    padding: "8px 8px 8px 16px"
---

# Design System: My wardrobe

## Overview

**Creative North Star: "The Designer's Sketchbook"**

The wardrobe is the user's own fashion sketchbook. The page is warm white paper, everything structural is drawn in near-black pen ink, and secondary text sits back in pencil grey. Building an outfit is dressing a faceless pen-line croquis by pasting the user's own photos onto it: each pasted piece gets a white die-cut border, a slight tilt and a strip of translucent tape. Handwritten annotations in Nanum Pen Script name the figure's slots with bowed leader lines, and switch from pencil to ink when a slot is filled.

The app has three areas, Wardrobe, Looks and Profile, joined by a plain sans nav. Saved looks are kept as small sketchbook pages: a hairline-framed 4:5 sheet holding a static croquis dressed in the look. People are represented by square ink monogram stamps, never by face photos.

The collection itself is the opposite discipline: an archive grid. Every piece sits in an identical 4:5 cell, the photo fills it edge to edge, gutters are tight and even, and nothing tilts, tapes or casts a shadow. Collage material is reserved for the croquis; the grid is the filing cabinet.

There is no brand hue. Colour on screen comes only from the clothes (the user's photos, or the demo garments); the interface is paper, ink and pencil, plus one functional red for errors and deletion. The rejected direction is a 3D-avatar dress-up screen: realistic person, pastel gradient sky, grey rounded item tiles with captions, a blue Save pill.

**Key Characteristics:**
- White paper, pen ink, pencil grey; no hue except the user's photos.
- Two hands: Hanken Grotesk for the interface, Nanum Pen Script for anything a designer would write on the page.
- An archive grid of uniform 4:5 cells with no ornament.
- Collage (die-cut border, tilt, tape, soft paste shadow) only on the croquis.
- Selection shown by marks (pen tick, ink outline, ink underline), never by colour.
- Pen-stroke icons and hand-drawn strokes that draw themselves in.
- Saved looks as framed sketchbook pages; people as monogram stamps, never faces.
- Where a piece is from is the owner's own words (a shop, secondhand, a gift), never a shop link, price or buy button.
- The demo community (made-up people and looks drawn from recoloured sample garments) is labelled as demo data in the UI.

## Colors

A monochrome stationery palette: off-white paper, near-black ink, two pencil greys and a hairline rule, with colour left entirely to the user's photos.

### Primary
- **Pen Ink** (ink): All primary text, the solid primary button, the croquis line, selection outlines, the tab underline, focus rings and the phone dock. The darkest hover (`#000`) is the only step past it.

### Neutral
- **Sketchbook Paper** (paper): Page background, text on ink, and the phone dock's paper button. Also the theme colour.
- **Soft Ink** (ink-soft): Running copy under headings (chapter lede, measurement lede), one step quieter than ink.
- **Pencil** (pencil): Secondary text, inactive tabs and counts, unfilled slot annotations and leader lines, icon buttons at rest, hints and units.
- **Faint Pencil** (pencil-faint): Placeholders, dashed slot targets on the croquis, ghost cell outlines, the resting underline of text buttons, scrollbars.
- **Hairline Rule** (rule): Dividers between the pages and around the measurements panel, select underlines, and the empty fill of a photo cell before it loads.
- **Die-cut White** (die-cut-white): The border around a pasted photo, a whiter white than the paper so the cut-out reads.
- **Tape** (tape, tape-edge): Translucent masking tape over pasted pieces, multiplied onto the photo.

### Functional
- **Correction Red** (danger): Errors, invalid fields and the delete hover only. Never decoration, never selection.

### Named Rules
**The Photos Are the Colour Rule.** The interface carries no hue. Any colour on screen other than Correction Red must come from a garment: a user's photo, or a labelled demo garment.

**The Mark, Not Hue, Rule.** Selection and state are shown with pen marks: a drawn tick, a 2px ink outline, a hand-drawn underline, a fill switching from pencil to ink. Never by tinting.

## Typography

**Display Font:** Nanum Pen Script (with Hanken Grotesk, cursive)
**Body Font:** Hanken Grotesk (with ui-sans-serif, system-ui)

**Character:** A clean, slightly warm grotesk for everything the app says, set against a designer's quick handwriting for everything that belongs on the page: chapter names, the figure's title, section titles, look titles, profile names, monograms, slot annotations, status words, measurement entries, the "saved" note.

### Hierarchy
- **Display** (Nanum Pen Script 400, clamp(3.5rem, 7vw, 5.5rem), 0.8): The handwritten chapter heading for the open category, and a person's name at the head of a profile (line-height 0.85).
- **Headline** (Nanum Pen Script 400, clamp(1.875rem, 7vw, 2.25rem), 1): The right page's title ("Dress the figure") and section titles (such as "Your looks"); also the size of handwritten numbers typed into measurement fields.
- **Annotation** (Nanum Pen Script 400, 1.5 to 1.875rem, 1): Croquis slot labels (30px in the drawing), the add-cell label, look titles (1.75rem), empty-note titles (2.25rem), status words, demo tags and small monograms (1.125rem), the saved note.
- **Title** (Hanken Grotesk 500, 1.125rem; 1rem at 860px or narrower): The site nav links; the current one is 700.
- **Body** (Hanken Grotesk 400, 1rem, 1.5): Ledes and hints; ledes capped at 40 to 56ch.
- **Label** (Hanken Grotesk 500/700, 0.9375rem): Buttons (700), tabs (500, 700 when open), text buttons (600).
- **Label small / Caption** (Hanken Grotesk 600/400, 0.875rem / 0.8125rem): Field labels, unit toggle, piece select; hints, counts (tabular figures), errors, privacy note, and the measurement caption under the croquis (pencil, tabular figures).

### Named Rules
**The Two Hands Rule.** Sans speaks for the app (controls, labels, instructions); handwriting is what a designer would write on the page (names, annotations, entries). Never set controls or instructions in the hand face, and never set a chapter name in the sans.

## Layout

On desktop the app is an open sketchbook spread: a two-column grid, the left page flexible and the right page `minmax(360px, 40%)`. The right page is sticky at full viewport height and scrolls on its own (`overflow-y: auto`) rather than shrinking the figure: the croquis keeps a working height of `min(560px, 62dvh)`. It is divided from the left by a hairline rule and an inset gutter shadow that reads as paper curving into the binding. Page padding is 32px top, clamp(20px, 4vw, 56px) sides, 48px bottom.

The archive grid is `repeat(auto-fill, minmax(150px, 1fr))` with a 10px gutter; every cell is 4:5. The first cell is always the dashed add slot; two faint ghost cells pad an empty chapter.

Single-page screens (Looks, Profile, a person's page) use a centred sheet up to 1280px wide with the same side gutters (32px top, 64px bottom). Looks sit in a grid of `repeat(auto-fill, minmax(230px, 1fr))` with 48px row and 24px column gaps; at 860px or narrower it becomes two columns (32px by 12px gaps) and the sheet padding drops to 24px 16px 48px.

The look detail page is two columns, `minmax(0, 0.9fr) minmax(0, 1.1fr)` with 48px gaps: the info block, then a stage that centres the dressed croquis (cropped to the body, 320:780) sized to fit the window with the feet in view, `min(100%, 340px, (100dvh - 220px) * 0.41)`, with a pencil hint below. At 860px or narrower it stacks info first; the figure is `min(100%, 300px, (100dvh - 180px) * 0.41)` and the stage keeps 96px of bottom padding for the tag strip.

Spacing runs on a 4px base (4, 8, 12, 16, 24, 32, 48, 64). Tight internal gaps use 8 to 12px, section breaks 24 to 32px.

At 860px and below the pages stack: page padding drops to 24px 16px 48px, the right page loses its stickiness and takes a top rule and a top gutter shadow, the croquis becomes a 520:760 block capped at 74vh with no minimum height, the archive becomes exactly two columns with an 8px gutter, and a fixed ink dock appears at the bottom (inset 12px plus the safe area) whenever pieces are on the figure and the figure is out of view.

## Elevation & Depth

Flat paper by default. Look frames, monograms and the segmented control are flat too. Depth appears only where the physical metaphor demands it: the binding gutter between the two pages, a pasted photo lifting off the page, and the phone dock floating over the content. The archive grid has no shadows at all.

### Shadow Vocabulary
- **Binding gutter** (`box-shadow: inset 18px 0 22px -20px rgba(23, 23, 23, 0.18)`; on phone `inset 0 18px 22px -20px`): The fold between the left and right pages.
- **Paste shadow** (an SVG rect filled `rgba(23, 23, 23, 0.16)`, offset 1.5px 3px, blurred 2.5px): Under each photo pasted onto the croquis.
- **Dock lift** (`box-shadow: 0 10px 24px -10px rgba(23, 23, 23, 0.5)`): The phone dock only.
- **Sheet lift** (`box-shadow: 0 12px 28px -14px rgba(23, 23, 23, 0.4)`): The folder picker sheet and the piece tag only; the card or info column holding an open folder sheet is raised above its neighbours.

### Named Rules
**The Collage Belongs to the Figure Rule.** Tilt, tape, die-cut borders and paste shadows appear only on pieces pasted onto the croquis. The archive grid stays square, flat and untaped.

## Shapes

Mostly square paper geometry. Photo cells, pasted photos and the archive grid have no radius. Look frames and monogram stamps are square as well. Controls take a barely-softened 4px corner (buttons, the unit toggle, the segmented control, the error box, icon buttons); focus rings 3px; the phone dock 6px. Borders are pen weight: 1.5px solid ink for line buttons, the unit toggle and field underlines, 1.5px dashed ink for the add slot, 1.5px dashed faint pencil for ghosts and empty notes, 1px dashed pencil for demo tags, 1px rule for dividers and look frames, 1.5px ink for monograms, the piece tag and the folder sheet, 1.5px rule for occasion buttons at rest. The swing tag is the one cut silhouette: a pointed end facing its piece (clipped, its two diagonal edges drawn in ink) with a 9px punched hole, mirrored when it hangs to the left.

Drawn strokes carry the hand: the croquis line at 1.6 with round caps and joins plus a faint offset echo stroke (0.9, 35% opacity) like a pencil underdrawing; leader lines at 1.2 bowed alternately left and right; icons on a 24 grid at 1.75 stroke with round caps; the tick at 2.4.

## Components

### Buttons
Solid, quiet and pen-weight.
- **Shape:** gently squared corners (4px), 44px tall.
- **Ink (primary):** ink fill, paper text, 700 weight, 24px side padding. Hover deepens to pure black. Used for "Add a photo" and "Save look".
- **Line (secondary):** transparent with a 1.5px ink border; hover lays a 5% ink wash. "Clear" and measurement secondary actions.
- **Paper:** paper fill on the ink dock, 40px tall, 16px padding.
- **Text button:** ink text with a 1.5px faint-pencil underline offset 5px; the underline turns ink on hover, pressed or expanded. Used for toggles ("Edit pieces", "Add your measurements").
- **Icon button:** 36px square, pencil icon; the danger variant turns red over a 7% red wash on hover.
- **States:** active presses down 1px; disabled drops to 32% opacity. Focus everywhere is a 2px ink outline, 3px offset.

- **Responsive label:** below 420px the primary add button shortens to "Add".

### Navigation
- **Site nav:** Wardrobe · Looks · Profile in sans at 1.125rem (1rem at 860px or narrower), 24px apart (16px on phone). Others are pencil 500 and turn ink on hover; the current area is ink 700 with a solid 2px ink bar beneath. A person's page counts as Looks. On the wardrobe the nav sits in the top bar in place of a visible title (the h1 is screen-reader only).
- **Segmented control:** a 1.5px ink outline with 4px corners, options divided by 1.5px ink rules, sans 0.875rem 600; the pressed option inverts to an ink fill with paper text. The Looks feed uses it for Everyone · Following · Yours, each with a tabular count.
- **Occasion filter:** a wrapping row of separate outlined buttons (Everyday, Work, Date night, Girls' night, Party, Weekend, Travel), 34px tall, 4px corners, a 1.5px rule border and soft-ink sans 0.875rem 600. Hover darkens the border and text to ink; pressed fills ink with paper text. The same control filters the Looks feed, tags a look in the save form (compact spacing), and serves as folder tabs on the profile.

### Tabs (chapter tabs)
- **Style:** sans 0.9375rem, pencil at rest with a pencil tabular count; the open tab turns ink and 700.
- **Signature:** the open tab gets a hand-drawn ink underline (a wavy SVG stroke, 2.2 weight) that draws itself in over 320ms.

### Archive cell
- **Corner Style:** square.
- **Background:** hairline rule grey until the photo loads; the photo fills the 4:5 cell with `object-fit: cover`.
- **Shadow Strategy:** none.
- **Selected:** 2px ink outline at 3px offset plus a 44px pen tick drawn over the top-right corner, haloed in paper.
- **Hover:** the photo brightens by 4% and gains 3% contrast.
- **Editing:** photos dim to 86%; a move select (underlined, no box) and a delete icon button sit beneath.
- **Add slot:** 1.5px dashed ink outline, a plus icon and a handwritten "add a top" label; hover lays a faint ink wash; while uploading it breathes in pencil with "pasting…".

### Inputs / Fields
- **Style:** no box. A 1.5px ink underline, with the value written in the hand face at 1.875rem and a pencil unit beside it.
- **Focus:** the underline thickens to 2.5px.
- **Error:** the underline turns Correction Red and a red caption sits below.
- **Unit toggle:** a 1.5px ink segmented control; the checked option fills ink.

### Croquis (signature)
An abstract, faceless pen-line fashion figure drawn parametrically in SVG from the user's height, bust, waist and hips. Empty slots show a faint dashed target and a pencil annotation ("tap a top") on a bowed leader ending in a dot. Tapping a piece pastes it into its region with a white die-cut border, a slot-specific tilt (-3 to 5 degrees), counter-rotated tape and a paste shadow; it drops in over 420ms from slightly above, rotated and enlarged. The annotation then switches to ink. Hovering or focusing a pasted piece shows a dashed ink ring; tapping takes it off. Path changes ease over 520ms when measurements change. On the look detail page pasted pieces become buttons ("<piece>: where it's from", aria-pressed); the tapped one keeps the dashed ink ring and hangs a swing tag. In read-only form (inside a look card) it draws only the figure and pasted pieces, cropped to the body, with no annotations, targets or take-off. When the figure is drawn to the user's measurements, a sans caption sits under it in HTML, not inside the drawing ("Drawn to your measurements: … tall · bust … · waist … · hips …", 0.8125rem pencil, tabular figures, 8px above).

### Look card
A saved outfit shown as a small sketchbook page.
- **Frame:** a 4:5 paper sheet with a 1px hairline rule and square corners, padded 12px 8px 8px, holding a static croquis cropped to the figure (no annotations, targets or take-off).
- **Status:** an optional pencil word in the hand face (1.125rem) at the top left: "yours", "published", "saved".
- **Body:** a handwritten title (1.75rem), then an author row with a small monogram, the name in sans 700 (underlined on hover) and a pencil handle and time, each kept to one line with an ellipsis; then actions.
- **Links:** the frame and the title open the look's detail page. An optional occasion label sits under the title in pencil sans 0.8125rem 600.
- **Follow:** a small (32px, 0.8125rem) Follow button can sit at the end of the author row. At 860px or narrower it is hidden on cards; on phones Follow lives on the look detail and people's pages.
- **Like:** a pen-stroke heart that fills with ink when liked and pops (scale 1.25 over 320ms), presses to 0.85, with a tabular count in sans 600.

### Monogram stamp
A square, ink-outlined (1.5px) paper stamp with initials in the hand face: 34px for bylines, 88px at the head of a profile. Square corners. It stands in for avatars; there are no face images.

### Profile head
Large monogram beside the person's name at display size, a pencil handle line (with a dashed "demo profile" tag on demo people), a soft-ink bio capped at 56ch, and tabular stats in sans 0.875rem 600.

### Empty note
A 1.5px dashed faint-pencil box, 32px padding, with a handwritten title in ink (2.25rem) over soft-ink copy and an action. It also serves as the not-found page ("This page isn't in the sketchbook") under the site nav.

### Follow button
A line button reading "Follow" that becomes an ink button reading "Following" when pressed; 44px by default, 32px small. Used on feed cards, the look detail page and people's pages, where a follower count sits alongside.

### Folder picker
A pen-stroke bookmark reading "Save", filled ink and reading "Saved" once the look is in a folder. It opens a 260px paper sheet above the control with a 1.5px ink border, 4px corners and the sheet lift shadow, fading in over 160ms. Inside: a handwritten "Save to" title (1.75rem), checkbox folders (ink accent) with tabular counts, and a new-folder line on an ink underline.

### Swing tag (signature, look detail)
You ask a garment where it came from by tapping it. The tapped piece on the croquis gets the dashed ink ring, and a 220px paper tag swings in beside it: to its right for pieces on the left half, to its left (point and hole mirrored) for pieces on the right half, always with the point facing the piece. The tag is a 1.5px ink outline with a punched hole and the sheet lift shadow, never filled with colour; the piece name is in the hand face at 1.75rem over the source in sans 600. It swings in from -6 degrees over 280ms. Tapping the same piece or pressing Escape closes it; tapping another moves it. At 860px or narrower there is no room beside the figure, so the tag becomes a strip fixed to the bottom edge (12px inset plus the safe area), point on the left, rising 16px over 260ms. A pencil hint under the figure reads "Tap a piece to see where it's from."

### Forms
The profile form and the save-a-look form reuse the handwritten underline field. The save-a-look form opens under a hairline rule with an optional look name (hand value at 1.75rem) and, when publishing without a profile, your name; it offers Save (line button) and Save & publish (ink button). It also holds the compact occasion filter and a folder select styled like the piece select (underlined, no box). In Edit pieces, each archive piece gains a "Where it's from" line input: sans 0.875rem on a 1px rule underline that turns ink on focus.

### Phone dock
Fixed ink bar with 6px corners: a count of pieces on the figure, an underlined "View" link in paper, and a paper Save button. It slides away when the figure is in view or nothing is on it.

### Motion
All motion uses one ease-out curve (`cubic-bezier(0.16, 1, 0.3, 1)`). Strokes draw themselves in (tab underline 320ms, tick 260ms); pieces fade in (320ms); state changes run 160 to 200ms. Reduced motion collapses every animation and transition to 1ms.

## Do's and Don'ts

### Do:
- **Do** keep the interface to paper, ink and pencil; let the user's photos supply every colour.
- **Do** put every collection piece in an identical 4:5 cell, edge to edge, square, untilted, with tight even gutters (10px, 8px on phone).
- **Do** reserve tilt, tape, die-cut white borders and paste shadows for pieces pasted onto the croquis.
- **Do** show selection with pen marks: the drawn tick, the 2px ink outline, the hand-drawn underline, pencil turning to ink.
- **Do** use Nanum Pen Script for what a designer would write on the page and Hanken Grotesk for every control and instruction.
- **Do** draw icons as single pen strokes (1.75 on a 24 grid, round caps) in currentColor.
- **Do** make the primary action a solid ink button with 4px corners.
- **Do** represent people with square ink monogram stamps in the hand face.
- **Do** label made-up people, looks and garments as demo data wherever they appear.
- **Do** reveal a piece's source by tapping it on the figure: an outlined paper swing tag, point toward the piece, with the source in the owner's words.

### Don't:
- **Don't** introduce a brand hue, gradient or tinted surface; Correction Red is for errors and deletion only.
- **Don't** build a 3D or realistic avatar, a pastel gradient sky, grey rounded item tiles with captions, or a coloured Save pill.
- **Don't** tilt, tape, round, caption or shadow cells in the archive grid.
- **Don't** give the croquis a face or realistic anatomy; it stays an abstract pen sketch even when drawn to measurements.
- **Don't** set buttons, tabs or instructions in the handwriting face.
- **Don't** use face photos or round avatars for people.
- **Don't** add shop links, prices or buy buttons to a piece's source, or fill a swing tag with colour.
