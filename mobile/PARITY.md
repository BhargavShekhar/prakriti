# Prakriti mobile and web comparison

The Expo app serves students. The comparison uses the web routes in `frontend/src/App.tsx`, their feature modules, the two design guides and the shared product brief. The table records the starting gaps and what the mobile app now does.

| Area | Starting point on mobile | Current behavior |
| --- | --- | --- |
| Home | Illustrated camera action, activity shortcuts and a journal preview | Forest navigation, river panorama, gold camera action, two illustrated game links, inline quiz packs with habitat portraits, ranks and four recent journal links. All games returns to the game chooser. |
| Echoes of the Mountains | Missing | Walk the Whisperveil Valley meadow, cross three bridges, talk to three guides, visit 12 species in any order, fill the field guide and share a favourite at camp. Read story opens the prologue. The field guide includes a tappable trail map. In-game conversations have a Skip button that records sightings without answering. A wrong guess still reveals the fact and counts as an encounter. One bird, one plant and one mammal unlock sharing. There is no score or time limit. |
| Save the Ganga | Embedded the web application through a WebView and a message bridge | Native steering, all eight stops, 24 tasks, projects, returning wildlife, passing boats, litter, health, replay and revisioned saves. Set course includes destinations for floating litter. |
| Nature quizzes | Could resume checked progress, with linear navigation | In-progress packs appear first. Students can move between questions, keep unchecked choices during the session, review checked answers, confirm an early finish and see options, scores and explanations. |
| Observe | Camera, gallery, three steps, optional location and notes | Also offers habitat suggestions, asks whether to keep details on photo replacement and derives optional mountain elevation from the current fix. Removing the fix or replacing the photo clears automatic elevation. Manual notes remain editable. |
| My journal | Category filters and recent entries | Keeps filters, labels guesses and unnamed finds, opens full photos from Home or the journal and provides an Add photo action. |
| Discovery map | Separate find and quiz views with a category filter | Both layers can appear together, with pack and category filtering and a numbered area list. The native map still uses its existing Leaflet WebView. Only aggregate map cells are supplied to it. |
| Check-in, leaderboard and account | Already available | The check-in remains a single scrolling form. The web version steps through questions. The mobile account screen, username registration, username or email login and sign-out protections remain. |
| Web-only screens | No research desk or separate email registration and Google sign-in | These remain outside the student app. The web research desk handles quiz creation, publishing, student review, observation moderation and research locations. |

## Native adaptation

The interface uses EB Garamond for headings and Nunito for actions and body text. The signed-in shell uses the web forest, paper, gold and green palette. Rounded touch controls and the dedicated Quizzes tab carry over from mobile. These changes supersede the earlier mobile guide’s all-Nunito headings, white tab bar and Home scene.

The games use React Native views, press targets, SVG, bundled images and Expo Audio. The fixed-camera meadow uses day and evening backgrounds rendered from the supplied Three.js scene. Asha’s directional frames come from the original jointed illustrator. The idle and proximity animations use frames rendered from the same jointed models as the browser game. Position, walking, collision checks, hit testing and camera movement run on the device. The field illustrations come from the original atlas and masks. River art, boats and sound effects come from the supplied Ganga assets. The walk’s short sound cues follow the original synthesis parameters.

The mobile package builds independently of the web directory. `src/games/outing.ts`, `campaign.ts`, `puzzles.ts` and `use-campaign.ts` are local copies of the supplied game logic. When changing rules, check both implementations. Native touch controls and destination lists take the place of desktop movement keys. Reduced motion skips the walking journey and decorative loops. Text instructions, numbered signals, step playback, replay, untimed rounds and hints remain available with sound muted.

## Explorer collection

Open **My badges** on Home or tap the avatar. Tap a badge to read its goal, the pencil to choose a red panda, otter or owl and a scarf, or the waving guide for a field tip. Close the editor to cancel. A selected avatar takes effect on Save.

The [badge rules](src/explorer/rewards.ts) grant nine distinct patches. The first saved observation and a finished quiz each earn one. The walk checks for three different kinds, a campfire favourite and at least six sightings. The river checks for a first project, two habitats, eight completed stops and a four/four split. Levels begin at 0, 2, 4, 6 and 9 unique badges. These cosmetic levels leave scores, ranks, difficulty and unlocks unchanged.

Loaded history is credited quietly. New awards wait for the observation or quiz request, local field guide write or river checkpoint acknowledgment. A conflict restores the returned projects quietly. Restarting a game preserves already collected patches. Only the avatar choices and badge keys are stored under `prakriti:explorer:v1:<user id>` in AsyncStorage. Clearing app data loses local history that current saves cannot reconstruct.

**Touch controls.** Drag the item to its bin or tap the bin. Swipe from the turtle to move one square or tap a legal neighbour. Both paths use the same rules. Reduce Motion keeps these controls, progress values and earned notices available without the animated return, badge stamp or wave.

## Backend support

- **Both games can run with the current API.** Ganga reads and posts authenticated checkpoints at `/api/ganga`. It preserves legacy saves, sends a revision with each update and loads the server copy after a conflict. Completed tasks, ordinary pickups and projects persist. Partial timed and puzzle rounds restart on return.
- **Cross-device rewards and avatars need backend support.** The current API has no avatar preference or lifetime achievement history. For sync, provide authenticated reads and updates for the two allowlisted avatar choices and a per-student ledger with unique badge IDs. Issue awards from verified observations, finished attempts and accepted campaign updates before saves are reset. Echoes needs saved encounter evidence for server verification. Never accept a client level as a score. No new requests to hypothetical endpoints are made.
- **Echoes has no account sync endpoint.** Like the browser version, it saves locally per student. Clearing app data removes that field guide. Moving a guide between devices would require a new server contract and a conflict policy.
- **Web-only features.** Research operations already have protected admin endpoints. Email registration and Google authentication exist on the web. The inspected configuration trusts browser return origins. Native Google sign-in would need an approved app return path and session handoff. There is no game dependency on Google sign-in.
- **Existing data limits.** The journal displays the latest 50 entries. Unchecked quiz picks and unsent discovery drafts are session state. Neither game awards quiz points.

## Verification

Run in `mobile/` with Node 22.19 and npm. The browser test uses an intercepted fixture API, including a failed write and a revision conflict. It does not require credentials, upload photos or call a production server.

```sh
npm ci
npm run typecheck
npm test
npx expo install --check
npx expo-doctor
npx expo export --platform all --output-dir .expo/check/verified
npx playwright-core install chromium
npm run test:flows
```

An existing Chromium executable can be selected with `CHROMIUM_PATH`. Set `FLOW_SHOTS` to a local directory to capture the Expo web test screens.

Native release checks still need an iPhone and Android device or emulator. Check real haptic strength, swipe and drag recognition while scrolling, the frame rate during cleanup on a mid-range Android device, VoiceOver and TalkBack, large text, motion preferences, audio interruption, device Back, real photo and location permissions, and cross-device Ganga saves against a test account. A successful Hermes export checks packaging. It cannot validate device behavior.
