# Echoes of the Mountains

**Prakriti · Web game design · 30 December 2026**

## The Last Lantern

A gust tears the paper lantern on the day Asha will lead the village walk. Two lights cross the river. Meera helps Asha investigate whether the trail is safe. The opening is skippable. There is no countdown.

1. **Paper forest.** Meet Tara. A friendly reply leads to a blue poppy, a blunt one to a cedar. Draw three details, answer the field question and return the sketch to Tara. Asha starts carrying the repaired frame.
2. **A shy friend.** Biren teaches a call if Asha apologises. Otherwise Asha waits quietly for the monal and returns to Biren. The monal becomes a companion and the sky panel fills in.
3. **Messages from beyond.** Match the ringed tail on Professor Ira’s board west of the middle bridge. This case works without a network connection once the game has loaded. The Community tab reads category totals from the existing map. My photos uses the signed-in player’s journal. The weekly challenge is optional.
4. **Wandering flames.** Niko’s route starts with the red panda in Emberwood. Refusing help sends Asha to the fox first. A travelling monal can reveal the second set of tracks. Both tails caught the sunset.
5. **Lantern night.** Light the three-panel lantern at camp. The villagers join the walk and the eastern gate opens.
6. **The forgotten trail.** Make a rubbing at the lookout east of Cedar Vale. Photograph the goral and return to Ira. The photograph comes from a second in-game camera and stays in the browser. Free exploration opens all 12 sightings. Bird companions can point out missing entries.

## Exploring the valley

Walk with the keyboard or tap an unobstructed point on the ground. The journal map and compass provide directions. Pins and E require proximity. The river has three bridges. Tents, animals, plants, trees, stones and the outpost have solid footprints.

The river follows the same bends as the collision boundary. A stationary pebble bed shows through the shallows, and the current carries highlights downstream through bridge shadows. Reduced motion holds the surface still.

**Restart** offers a new walk or a replay from a previous choice with Tara, Biren or Niko. A replay preserves the field guide and resets the selected guide’s decision and all later story progress. A full restart clears the in-game guide and choices. Both keep the sound preference and leave the student’s Prakriti journal untouched.

The [outing rules](../../frontend/src/features/echoes/outing.ts) store the active mission separately from sightings. An unrelated plant or animal cannot take part in an active mission. Dismissing an encounter leaves unanswered choices pending. A completed action saves immediately. Asha can repair a strained relationship later. Existing journal entries and contiguous completed panels carry over.

The [controller](../../frontend/src/features/echoes/trip.ts) saves the walk per signed-in user on this browser. Sound effects use Web Audio. Wind, water and footsteps change on the trail. The game quiets the ambience during dialogue, suspends sound when hidden or paused and closes audio when leaving the game.

The field guide uses the [Whisperveil illustrations](whisperveil-art.md). On the trail, the guides share [Asha’s character model](../../frontend/src/features/echoes/storybook.ts) and turn to face her as she approaches. The browser animates [jointed animal models](../../frontend/src/features/echoes/wildlife.ts). The mobile build plays rendered frames from these same models. Animals notice Asha within 5.4 units. The red panda steps closer, the fox and goral retreat, the marmot stands watch and birds turn or take flight. Each encounter resets beyond seven units.

The built-in ImageGen tool generated the original [field guide illustrations](../../frontend/public/fieldbook.webp). The prompt was

> Create a transparent square sprite atlas for a Himalayan naturalist's field notebook. SIX isolated illustrations in a strict grid of THREE equal width columns and TWO equal height rows on a fully transparent background. Each subject fits within its own cell with a clear 12 percent empty margin. All six centers exactly aligned at x=1/6, 1/2, 5/6 and y=1/4 and 3/4. No grid lines, no borders, no text or letters. Detailed realistic hand-painted watercolor and coloured pencil illustrations, lively and charming, rich vibrant colours, crisp silhouettes. Top row left: a small red-billed blue magpie, blue wings, black head, white nape, very long blue and white tail angled downward, bright coral bill and feet, perched on a tiny twig. Top row middle: a lush green fern, fine paired leaflets on elegant curved fronds and a single coiled young fiddlehead. Top row right: one Himalayan goral, grey brown coat, white throat patch, dark short backward curving horns, full body standing in profile. Bottom row left: a vivid blue and orange common kingfisher with long black bill perched upright on a small twig. Bottom row middle: one red rhododendron flowering branch with a rounded cluster of rich red bell-shaped flowers and dark glossy elliptical leaves. Bottom row right: a fluffy golden brown Himalayan marmot standing upright on hind legs, tiny ears, paws held over tummy. No background washes, no cast shadows, no frames, labels or scenery.
