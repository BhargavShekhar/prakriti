---
name: Prakriti Web
description: An illustrated nature field guide for recording finds and exploring habitats.
colors:
  forest: "#103f32"
  primary: "#116b4d"
  primary-foreground: "#fff"
  accent: "#ffca49"
  accent-foreground: "#283a23"
  background: "#fcfaf2"
  foreground: "#133f32"
  card: "#fffef9"
  secondary: "#daefde"
  muted: "#e9f2e6"
  muted-foreground: "#49665b"
  border: "#cedacf"
  input: "#799284"
  ring: "#116342"
  destructive: "#a73024"
typography:
  greeting:
    fontFamily: "EB Garamond, Georgia, serif"
    fontSize: "clamp(3rem, 5.6vw, 5.25rem)"
    fontWeight: 710
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  display:
    fontFamily: "EB Garamond, Georgia, serif"
    fontSize: "clamp(2.25rem, 4.2vw, 3.25rem)"
    fontWeight: 710
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  guide-title:
    fontFamily: "EB Garamond, Georgia, serif"
    fontSize: "clamp(1.85rem, 3vw, 2.35rem)"
    fontWeight: 710
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Nunito, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
  button:
    fontFamily: "Nunito, sans-serif"
    fontSize: "15px"
    fontWeight: 800
    lineHeight: 1.25
rounded:
  lg: "0.55rem"
  xl: "0.77rem"
  camera: "12px"
  scene: "14px"
spacing:
  page: "1180px"
  gutter: "clamp(18px, 4.5vw, 64px)"
  pack: "16px"
  card: "24px"
components:
  camera-link:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    padding: "16px 26px"
    rounded: "{rounded.camera}"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    padding: "8px 20px"
    rounded: "{rounded.lg}"
    typography: "{typography.button}"
  button-outline:
    backgroundColor: "{colors.primary-foreground}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    typography: "{typography.button}"
  button-ghost:
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
  input:
    height: "48px"
    padding: "4px 12px"
    rounded: "{rounded.lg}"
    typography: "{typography.body}"
  navigation:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.background}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.xl}"
    padding: "24px 0"
---
# Design System: Prakriti Web

## Overview

**Creative North Star: "The illustrated nature field guide"**

A river panorama opens the guide. The greeting sits in the clear space beside the red panda, with a single invitation to add a photo or continue a discovery.

Landscape illustrations introduce games. Smaller habitat portraits help students recognize a pack when they return to a quiz. Journal entries give their own photographs room alongside the illustrations.

**Key Characteristics:**
- Forest navigation on warm paper
- Serif headings and rounded labels
- Habitat artwork paired with plain language

## Colors

### Primary
Forest anchors navigation. Primary green carries actions and links, with white text on filled buttons.

### Secondary
Gold highlights the camera, the current destination and play controls on hover or focus. Pale green marks the quiz score and muted green fills quiet hover states.

### Neutral
Paper surrounds near-white cards. Use deep green ink for instructions and muted ink for supporting detail. Field edges are stronger than list dividers. Red marks errors.

**The Navigation Rule.** Pair gold text with a line at the edge of the current destination.

## Typography

EB Garamond sets the greeting, page titles and guide headings. Nunito carries instructions, game names and controls.

### Hierarchy
- **Greeting** uses the largest scale. Above 12 characters, the first name triggers a smaller setting. At 760px and below the standard greeting scales from 2.125rem to 3rem.
- **Display and guide titles** balance across lines. Compact utility headings use Nunito at 900.
- **Body and buttons** use semibold and extra-bold text respectively. The camera label uses 18px at 900 on desktop.

## Layout

Center content inside the page width and fluid gutters. Let the panorama reach both viewport edges. Games and quizzes share a 1.7fr / 1fr grid with a 32–60px gap. The journal spans both columns.

At 1000px and below, fix navigation to the bottom and leave space for the device inset. Stack the dashboard at 960px and quizzes at 860px. At 760px, shift the panorama crop to the right and halve the four-column photo grid. At 560px, place each game image beside its description.

## Elevation & Depth

Thin dividers separate pack rows. The game chooser uses a translucent forest backdrop. Quiz questions sit directly on paper.

**Shadow Vocabulary**
- Camera action uses a soft amber shadow (`0 3px 8px #70480026`).
- Primary buttons have a shaded inside edge (`inset 0 -2px 0 #063c2a66`).

## Shapes

Use gentle corners on fields and buttons. Round game scenes more generously and clip their images. Desktop scenes use a 1.46 aspect ratio and a circular 44px play control. Journal photos have an 8px radius.

## Components

- **Camera link.** Pair a camera outline with the current action. Lighten and lift 2px on hover, then depress 1px on press. Compact padding to 13px 12px at 760px.
- **Buttons and inputs.** Standard controls are 48px tall or taller. Outline and ghost actions gain a muted fill on hover. Use a green focus ring, red invalid state and half opacity when disabled.
- **Navigation.** The desktop masthead stays visible at the top. The active line moves from bottom to top when the links move below the content. Use an inset gold focus outline on forest.
- **Cards and rows.** Separate card content with 24px gaps, or 16px for compact cards. Pack rows use 60 × 76px artwork and a green divider when expanded.
- **Game links.** Keep titles and descriptions below desktop scenes. Hover and keyboard focus enlarge the image to 1.045 times its size and turn the play circle gold.

## Do's and Don'ts

### Do:
- **Do** preserve the habitat portrait between pack selection and quiz progress.
- **Do** keep the camera label in sync with the saved draft.

### Don't:
- **Don't** rely on color alone to indicate the active destination.
- **Don't** animate reveals or transitions when reduced motion is requested.
