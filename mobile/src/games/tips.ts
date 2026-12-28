import type { Activity } from "./campaign";
export const tips: Record<Activity, string[]> = {
  clean: [
    "Pick a tool at the top of the river, then tap a floating item. The yellow tool is the one you’re using.",
  ],
  rush: [
    "Collect all nine items before time runs out. Try Untimed to practise. Opening this hint pauses the timer.",
  ],
  rescue: [
    "Choose Cutters. Start with knot 1, then cut 2, 3, 4, 5 and 6. The numbers stay in place as the net comes loose.",
  ],
  sort: [
    "Look at the item’s name. A PET bottle goes in Plastic and an aluminium can goes in Metal.",
    "A foil-lined packet or coated cup has more than one material. Choose Mixed.",
  ],
  signal: [
    "Choose Watch signals to play the pattern, or Step by step to read one number at a time. The same buoy can appear twice.",
    "After the last step, choose My turn. Repeat the buoy numbers in order. Replay shows the same pattern again.",
  ],
  trace: [
    "Tap a question mark to take a sample. The number tells you how many squares away the leak is.",
    "A 1 means the leak is directly above, below, left or right. Compare two samples to narrow the search.",
  ],
  pipes: [
    "Tap a tile to rotate it a quarter turn. Start at In on the left. The connected pipes turn blue.",
    "Follow the blue path to the filter. You can leave unused pipes on the board.",
  ],
  route: [
    "Tap a pale yellow square next to the turtle to move it one step. You can’t move diagonally or cross nets.",
    "Plan a path to the flag before moving. Reset route gives you all your moves back.",
  ],
};
