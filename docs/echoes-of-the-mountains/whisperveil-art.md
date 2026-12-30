# Whisperveil field art

Generated with built-in imagegen as a single transparent atlas at `frontend/public/whisperveil.png`. The field guide and the meadow share the frame coordinates in `frontend/src/components/fieldbook.ts`.

## Prompt

Use case: illustration-story. Produce a square TRANSPARENT PNG game sprite atlas in exactly 3 even columns and 3 even rows. Exactly NINE distinct original cutout illustrations. Each centered in its own equal square cell with about a 10% clear gutter inside all 4 sides. No grid lines. No words. Nothing touches another cell. Charming gouache and colored-pencil Indian mountain naturalist's field guide, carefully observed silhouettes, luminous rich natural color, readable forms, subtle warm dark outlines and fine painterly details. No ground patches, backgrounds, cards or drop shadows. Every subject full body, no cropping.
Top row, left to right: (1) one male Himalayan monal pheasant standing facing left with rich iridescent emerald crest, copper collar, peacock blue wings, cinnamon tail, (2) a single small squat brown spotted owlet with white spots and bright yellow eyes facing viewer, (3) one red panda, orange rust fur white face patches black feet walking to the left with a fluffy striped tail.
Middle row left to right: (4) a single standing red fox side view facing left with a white-tipped bushy tail, (5) a small clump of sky-blue Himalayan poppies with yellow stamens and green leaves, (6) one full grown deodar cedar conifer tree from trunk to gently drooping tip, evergreen with layered boughs.
Bottom row: THREE friendly human guides with soft illustrated storybook faces, warm medium brown skin tones, slightly oversized heads, hiking boots. Each standing full-length facing the viewer, feet visible. Left: a smiling young woman field botanist in a vivid turquoise jacket with dark braid and glasses carrying a sketchbook. Center: a cheery old man birdwatcher with grey moustache and woolly mustard beanie, dark blue coat and binoculars. Right: a smiling young adult male trail guide with burgundy red windbreaker, green backpack and hiking staff.
Aim for same size within cells. True transparent cutouts, crisp clear forms.

## Camp and woodland

The built-in imagegen tool produced `frontend/public/valley-scenery.png` in two steps. The browser draws the six tiles at world scale. The mobile day and evening backgrounds are rendered from that scene.

### Generation prompt

A transparent PNG sprite atlas of exactly six separate, cleanly isolated, hand-painted game scenery assets in a regular three column by two row grid, LANDSCAPE aspect ratio 3:2. Equal square cells, clear transparent gutters, nothing touches another object. Each object is fully visible, centered in its cell, fills about 88 percent height or width, comfortable 6% clear margin on every side. No ground plane, no floating islands, no background, no cast shadows, no words, no labels or borders. Richly detailed semi-realistic naturalist field-guide gouache illustrations, fine sharp silhouettes, sunlight from upper left. Seen from an elevated three-quarter top-down angle like in an isometric cozy mountain hiking game. True botanical shapes, never geometric cones.
Top row left cell: ONE tall slender Himalayan spruce tree, intricate deep pine green needles, irregular outstretched feathery layers of slightly drooping boughs with sunlit bright tips, visible brown lower trunk. Top middle cell: ONE majestic wider deodar cedar, curved drooping leader, fine rich blue-green needle brushwork, lush layered billowy sprays, some crooked branches and brown trunk visible. Top right cell: ONE gorgeous mountain maple tree in autumn, asymmetrical clusters of vivid orange, crimson and sunlit gold leaves, branching dark trunk visible, full crown.
Bottom left cell: ONE freestanding realistic deep turquoise A-frame expedition canvas tent, open at front with a tied-back cream flap and a glimpse of bedding in dark doorway. Centered in cell, facing toward lower RIGHT with left side panel visible. Richly detailed folded fabric, seams, ridge pole, tan hem, stakes and short guy ropes. Bottom middle cell: ONE saffron orange expedition tent same scale and elevated viewpoint, front opening facing lower LEFT with right side visible, triangular shape, tied-back cream flap, seams and ropes, warm interior. Bottom right cell: ONE beautiful small multi-trunked young mountain pine with three forked branches, tufts of fresh light green needles.
Keep all six distinctly isolated with full bases and no overlap. Readable game assets, softly textured, high craftsmanship.

### Transparency edit

Remove the pale white background and ALL white haze from these six painted game cutouts, making all areas between them and around them perfectly transparent (alpha zero). Preserve the exact 3 column 2 row arrangement and painted characteristics of the spruce, deodar, maple, turquoise camping tent, orange camping tent and small pine. Ensure true alpha transparency in every empty area. No shadows. Crisp opaque objects. Return transparent PNG.

## Trail guides

The browser draws the guides with the same jointed canvas illustrator as Asha. For mobile and the dialogue portraits, the illustrator renders the poses to `frontend/public/guides.png` and `mobile/assets/games/guides.png`. Each row contains four 124 × 176 cells. The first pair faces forward and right, and the second pair repeats those views mid-blink. The rows follow the field guide order of Tara, Biren and Niko.
