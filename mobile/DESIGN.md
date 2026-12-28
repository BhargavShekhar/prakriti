---
name: Prakriti Mobile
description: A pocket field guide for photographing finds and exploring nature with quizzes.
colors:
  forest: "#103F32"
  ink: "#133F32"
  muted: "#49665B"
  green: "#116B4D"
  cream: "#FCFAF2"
  mint: "#DAEFDE"
  gold: "#FFCA49"
  white: "#FFFFFF"
  line: "#DDE7DA"
  peach: "#FFE6CB"
  blue: "#DDF1FB"
  red: "#A73024"
typography:
  title:
    fontFamily: "EB Garamond"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: "37px"
    letterSpacing: "-0.7px"
  headline:
    fontFamily: "Nunito"
    fontSize: "24px"
    fontWeight: 900
    lineHeight: "32px"
    letterSpacing: "-0.65px"
  question:
    fontFamily: "Nunito"
    fontSize: "21px"
    fontWeight: 900
    lineHeight: "28px"
  body:
    fontFamily: "Nunito"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: "21px"
  button:
    fontFamily: "Nunito"
    fontSize: "16px"
    fontWeight: 900
    lineHeight: "21px"
  label:
    fontFamily: "Nunito"
    fontSize: "14px"
    fontWeight: 900
    lineHeight: "18px"
  hint:
    fontFamily: "Nunito"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: "18px"
  tab:
    fontFamily: "Nunito"
    fontSize: "12px"
    fontWeight: 900
    lineHeight: "16px"
rounded:
  input: "16px"
  chip: "16px"
  button: "18px"
  card: "24px"
  forest: "30px"
spacing:
  wrap: "8px"
  row: "10px"
  group: "12px"
  page: "16px"
  card: "18px"
  gutter: "20px"
components:
  button-green:
    backgroundColor: "{colors.green}"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "10px 14px"
  button-gold:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "10px 14px"
  button-mint:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "10px 14px"
  button-white:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "10px 14px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.input}"
    padding: "12px 16px"
  chip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.chip}"
    padding: "8px 13px"
    typography: "{typography.label}"
  chip-selected:
    backgroundColor: "{colors.green}"
    textColor: "{colors.white}"
    rounded: "{rounded.chip}"
    padding: "8px 13px"
    typography: "{typography.label}"
  card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  navigation:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.cream}"
    typography: "{typography.tab}"
    padding: "8px 5px"
  discovery-steps:
    textColor: "{colors.green}"
    typography: "{typography.label}"
---
# Design System: Prakriti Mobile

## Overview

**Creative North Star: "A pocket field guide"**

Warm paper, forest green and sunny gold frame a student’s discoveries. On Home, a red panda holds binoculars beside the invitation to add a photo. The gold camera in the bottom bar leads to the same task.

Once a student starts a discovery, their photograph takes the panda’s place. A small copy of the photo stays beside the identification prompt. In My journal, the photo fills the width of the entry above the student’s notes.

**Key Characteristics:**
- Illustrated habitats on Home and sign-in
- Rounded controls with a solid lower edge on buttons
- Short labels and visible checks for selected choices

## Colors

The light palette lives in `c` in [src/ui.tsx](src/ui.tsx). The Expo app uses the light appearance in portrait orientation.

### Primary
**Forest green** carries actions, progress and selection. Use white text on solid green. **Sunny gold** draws attention to Add photo, the central Observe control, earned badges and the active tab. Gold takes dark ink.

### Secondary
**Mint** marks selected avatars, successful saves and correct answers. **River blue** marks a pending quiz choice and the Save the Ganga row. **Peach** marks a checked answer that missed the mark.

### Neutral
**Warm paper** fills the page. White cards and fields have pale green outlines. Deep ink carries the question or action and muted ink carries the hint. **Brick red** marks errors and the Discard action.

**The Answer Rule.** Keep a choice blue until it is checked. Then mark the correct choice with mint and a check, and explain the result in words.

## Typography

[App.tsx](App.tsx) loads Nunito SemiBold as `NunitoBody` and Nunito Black as `NunitoBlack`. The `T` component rounds line height to 1.32 times the type size and tightens tracking by 0.65 at sizes of 22 and above. In the tokens, px represents the equivalent React Native layout unit at default scale.

### Hierarchy
- **Title and headline** use EB Garamond Bold at 32 for greetings and screen names, and Nunito Black at 24 for the wordmark.
- **Question** sets quiz prompts and section headings at 21.
- **Body and button** share size 16. The weight changes from 600 for reading to 900 for actions.
- **Label and hint** share size 14. Use the heavier face for field labels and chips, the lighter face for hints. Tab labels use 12. Error messages use 15 in red.

## Layout

Keep the header and bottom bar inside the safe area. Center the single column at a maximum width of 560. The scrolling `Page` leaves 20 on each side, 10 above and 38 below. Separate sections by 16, grouped fields by 12, row items by 10 and wrapping choices by 8.

In [Home](src/Home.tsx), the river panorama is at least 210 tall. Reserve 56% of the inner width for text. Below 380, drop the camera icon from Add photo. The collection shortcut sits between the panorama and game links. Each game has its own row.

## Elevation & Depth

Cards sit flat with a fine outline. Buttons have a solid lower edge 3 units deep, in dark green (`#094936`), amber (`#E99D29`) or pale green (`#C6E3D0` for mint and white). The shared controls use no drop shadows.

## Motion and feedback

[Screen changes](src/explorer/motion.tsx) fade in over 180 ms. Mission tracks fill from the left over 290 ms. Keep the touch area of floating objects still. Shared values drive the sprites and water on the UI thread. Pause the game when a hint covers it or the app moves to the background.

The [red panda](src/Forest.tsx) waves once when asked for a field tip. A newly earned patch stamps into place in 420 ms. Announce the badge and any new level together. Restoring a save is quiet. Reduced motion shows the result immediately and preserves direct manipulation.

## Shapes

Fields and chips share a 16-unit radius. Buttons round to 18, cards and the map to 24, and the avatar editor sheet to 24. Clip artwork to the outer curve. Keep the profile portrait and raised Observe camera circular.

## Components

- **Buttons.** Use `Btn` for a named action. Allow at least 52 in height and let the centered label wrap. Busy buttons keep the title and show a spinner. `Tap` scales to 97% at 82% opacity while pressed and dims to 48% when disabled. Reserve haptics for meaningful choices, game milestones and new badges.
- **Fields.** Keep the label above the input with a gap of 5. Single-line fields start at 50 tall and multiline fields at 90. A red outline and a message below the field identify an error. Focus uses platform defaults.
- **Chips.** Let choices wrap across rows. A chip is at least 44 tall. Selecting one adds a white check, switches the fill to green and exposes the selected state to assistive technology.
- **Cards.** The standard white card has a 1-unit outline, 18 padding and 12 between items. Activity rows use 15 padding, a leading icon and a trailing chevron. Quiz options use a 2-unit outline and a letter tile that becomes a check on the correct answer.
- **Navigation.** Home, Quizzes, Observe, Map and Journal share the bottom bar. A gold line and label mark the active tab against forest green. Observe rises 20 above its usual position in a gold circle 54 across. Opening a focused task hides the bar and shows a labeled back action in the header.
- **Collection.** [Circular embroidered patches](src/explorer/art.tsx) use a gold border and a distinct nature motif. Pair reduced opacity with a lock for unearned badges and a check for earned ones. Let students read any goal. Preview the animal and scarf together before saving.
- **Discovery steps.** [Observe](src/Observe.tsx) pairs Photo, Identify and Share with numbered labels and equal-width tracks 7 high. Green extends through the current step. The photo preview fits the full image into a 240-high area before shrinking to a 76-square thumbnail for Identify.

## Do's and Don'ts

### Do:
- **Do** change Add photo to Continue discovery when a draft has a photo.
- **Do** keep the optional location explanation beside the control that shares the spot.
- **Do** pair quiz feedback with the correct answer in words or a visible check.

### Don't:
- **Don't** use a green fill alone to show which chip is selected.
- **Don't** hide the action label while a request is in progress.
- **Don't** play the entrance, wave or stamp animations when reduced motion is enabled.
