---
version: 1
slug: "src-routes-looks-id-tsx"
primary_target: "src/routes/looks.$id.tsx"
related_targets: []
---

# Look detail

Scope: `/looks/$id`, opened from any look in the Looks feed, a profile or a folder. Mode: Operate. It shows one outfit, who made it, and where each piece is from. Inherits the sketchbook world in DESIGN.md.

Audience and task: someone browsing other people's outfits who wants to know what each piece is and where it came from, and to like it, save it to a folder, or follow its author.

Constraint (PRODUCT.md principle 3, "Rediscover, don't acquire"): sources are what the owner wrote (shop, secondhand, gift, how long they've had it). There are no buy buttons, shop links or prices.

## Revision (user, after first build)

"instead of the tags under the look, make it that every time a user tap on the clothes of another outfit it tells where is that from, i don't need the worn information". The tag list and all "owned / worn" information are removed. Tags now appear only for the piece the visitor taps.

## Direction contract

THESIS: You ask a garment where it came from by touching it. The outfit is shown whole on the figure, and tapping a piece hangs a paper swing tag off that piece with its name and source. It refuses both the "shop the look" list and a static spec table.

OWN-WORLD: The existing sketchbook world: paper #FDFDFB, ink #171717, pencil #666, Nanum Pen Script for the piece name and the title, Hanken Grotesk for the source. The tag is a 1.5px ink outline with a pointed end facing the piece, a punched hole and the sheet-lift shadow. It is never filled with colour.

STORY: The visitor sees the whole outfit, taps a piece, and reads what it is and where it's from. They tap others, and like, save to a folder or follow the author.

FIRST VIEWPORT: On desktop there are two columns. The left one holds the handwritten title, the author stamp and name with Follow, the occasion, like and Save, and a demo-data note. The right one holds the dressed croquis, sized to fit the window with the feet in view, and a pencil hint below: "Tap a piece to see where it's from." On a phone the info block comes first, then the figure. A tapped piece's tag rises as a strip fixed to the bottom edge.

Signature interaction: tapping a piece rings it with a dashed ink line and swings a tag in beside it, to the right of pieces on the left half and to the left of pieces on the right, with the point facing the piece. Tapping the same piece or pressing Escape closes it, and tapping another moves the tag.

FORM: Hang tags, dealt structure (position 5 of my list), chosen by the user, then revised by the user to tap-to-reveal. seed:c3be85a0293295c4

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
