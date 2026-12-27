# Echoes of the Mountains

**Prakriti · Game design document · Draft 0.1 · 28 December 2026**

## Current direction · A page for Prakriti

The web dashboard opens a relaxed field trip. Meera invites Asha to make a page for their class. A student can pick any of six sightings in the meadow. A conversation invites them to notice a colour, shape, movement or behaviour, then offers an observation and a reaction. Either reply saves the discovery. There is no score, countdown or survival penalty.

The player clicks or taps dry ground, a marker or an entry in the guide. Asha is an animated 2D character in a 3D meadow. The view stays at a fixed angle. The pathfinder takes the footbridge when the destination is across the stream. The field guide remembers the sightings, and the camp conversation lets the player choose a favourite after visiting one bird, plant and mammal. All six remain accessible. Audio cues are synthesized effects, not field recordings. The game works with sound off.

The [outing rules](../../frontend/src/features/echoes/outing.ts) and [controller](../../frontend/src/features/echoes/trip.ts) save the walk for each signed-in student in this browser. Review the walk with students before adding new areas. Check whether they recognise a tappable sighting, cross the bridge independently and can explain one observation in their own words.

The built-in ImageGen tool generated the [field guide illustrations](../../frontend/public/fieldbook.webp). The prompt was

> Create a transparent square sprite atlas for a Himalayan naturalist's field notebook. SIX isolated illustrations in a strict grid of THREE equal width columns and TWO equal height rows on a fully transparent background. Each subject fits within its own cell with a clear 12 percent empty margin. All six centers exactly aligned at x=1/6, 1/2, 5/6 and y=1/4 and 3/4. No grid lines, no borders, no text or letters. Detailed realistic hand-painted watercolor and coloured pencil illustrations, lively and charming, rich vibrant colours, crisp silhouettes. Top row left: a small red-billed blue magpie, blue wings, black head, white nape, very long blue and white tail angled downward, bright coral bill and feet, perched on a tiny twig. Top row middle: a lush green fern, fine paired leaflets on elegant curved fronds and a single coiled young fiddlehead. Top row right: one Himalayan goral, grey brown coat, white throat patch, dark short backward curving horns, full body standing in profile. Bottom row left: a vivid blue and orange common kingfisher with long black bill perched upright on a small twig. Bottom row middle: one red rhododendron flowering branch with a rounded cluster of rich red bell-shaped flowers and dark glossy elliptical leaves. Bottom row right: a fluffy golden brown Himalayan marmot standing upright on hind legs, tiny ears, paws held over tummy. No background washes, no cast shadows, no frames, labels or scenery.
