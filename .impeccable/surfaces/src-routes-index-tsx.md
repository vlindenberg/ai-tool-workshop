---
version: 1
slug: "src-routes-index-tsx"
primary_target: "src/routes/index.tsx"
related_targets: []
---

# Wardrobe view

Scope: the wardrobe view at `/`, the app's home. Mode: Operate. The user browses and adds pieces equally, grouped by category. The first build ships the real empty state and working photo upload, with no sample clothes (user's choice). Pieces live in the browser (IndexedDB) until accounts are decided.

Audience and task: anyone digitizing their own closet. They open a category, add photos of pieces, and pick pieces into an outfit. Success: adding a piece takes one tap plus a photo, and building a look feels like play.

Unresolved: background removal (cut-outs are a white die-cut border around the photo, not a matte), accounts, a saved-outfits screen, device priority (built to work on phone and desktop alike).

## References

The user supplied two fashion-sketchbook pages as references: pen-line croquis on white paper with fabric and photos collaged on, tape, and handwritten annotations with leader lines. They chose "Sketchbook look": keep the paper-doll topology and take the sketchbook's materials, with colour coming only from the user's own clothes. Anti-reference (user: "i don't want something like this"): a 3D avatar dress-up screen with a realistic person, a pastel gradient sky, grey rounded item tiles with captions, and a blue Save pill.

The user then sent three more references: archive-style clothing grids (pieces on hangers against white boards; flat-lays on stone tiles, each in its own equal cell; cut-out jackets on white in a strict grid). They set the collection grid: uniform aligned cells, garments as the only subject, no tilt or ornament.

The user also asked for measurements: users enter height, bust or chest, waist and hips, and the croquis adapts to them. They are optional, stored on the device, and the figure stays an abstract pen sketch.

## Direction contract

THESIS: The wardrobe is the user's own design sketchbook. Pieces are photos pasted onto the page, and building an outfit is dressing a pen-line croquis by collaging those photos onto it. It refuses both the white-grid closet app and the 3D-avatar dress-up screen.

OWN-WORLD: The page is white paper (#FDFDFB) with near-black pen ink (#171717) and pencil grey (#666) for secondary text. There is no brand hue: colour comes only from the user's photos. The collection is an archive grid: every piece in an identical 4:5 cell, photo filling it edge to edge, tight even gutters, no tilt, tape or shadow. Collage material (white die-cut border, translucent tape, tilt) belongs only to pieces pasted onto the croquis. The croquis is an abstract, faceless pen-line fashion figure in SVG. Handwritten annotations (Nanum Pen Script) name each slot with leader lines, and Hanken Grotesk is the UI face. The primary action is a solid ink button.

STORY: Visitors see that their closet is sorted into chapters. They believe adding a piece is quick, and they add one, then tap pieces to paste them onto the figure and save the look.

FIRST VIEWPORT: The desktop is an open sketchbook spread. The left page has the title, the chapter tabs (sans, with a hand-drawn pen underline on the open one), "Add a photo" in ink on the right, a big handwritten chapter heading, and an archive grid of pieces whose first cell is a dashed "add" outline. The right page holds the croquis at full height with handwritten slot annotations and leader lines, and Save look below. On a phone the pages stack, the figure follows the pieces, and a sticky ink bar shows how many pieces are on the figure, with View and Save.

Signature interaction: tapping a piece pastes it onto its region of the croquis (torso, hips and legs, shoulders, feet, beside the hand), tilted and taped, and its annotation switches from pencil "tap a top" to ink. The piece on the left page gets a pen tick. Selection is shown by marks (tick, ink outline), never by hue. Tapping a pasted piece on the figure takes it off. Move and delete live behind an "Edit pieces" toggle. The croquis is drawn from the user's measurements (height, bust, waist, hips), so its proportions are theirs.

FORM: Paper Doll Book, the top-ranked of my grounded list (position 1), chosen by the user as IMPECCABLE'S PICK, then translated into the user's sketchbook references, which pin its materials: "Sketchbook look". seed:12e62c2a39c68046

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
