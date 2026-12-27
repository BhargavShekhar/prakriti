import { useRef } from "react";
import { activities, type Activity } from "./campaign";
import { Sprite } from "./Sprite";
import glove from "./glove.svg";
import cutters from "./cutters.svg";

const tips: Record<Activity, string[]> = {
  clean: ["Pick a tool at the top of the river, then tap a floating item. The yellow tool is the one you’re using."],
  rush: ["Collect all nine items before time runs out. Try Untimed to practise. Opening this hint pauses the timer."],
  rescue: ["Choose Cutters. Start with knot 1, then cut 2, 3, 4, 5 and 6. The numbers stay in place as the net comes loose."],
  sort: ["Look at the item’s name. A PET bottle goes in Plastic and an aluminium can goes in Metal.",
    "A foil-lined packet or coated cup has more than one material. Choose Mixed."],
  signal: ["Tap Watch signals. Remember the numbers of the yellow buoys in order. The same buoy can flash twice.",
    "When the lights stop, tap the sequence. Replay shows the same pattern again."],
  trace: ["Tap a question mark to take a sample. The number tells you how many squares away the leak is.",
    "A 1 means the leak is directly above, below, left or right. Compare two samples to narrow the search."],
  pipes: ["Tap a tile to rotate it a quarter turn. Start at In on the left. The connected pipes turn blue.",
    "Follow the blue path to the filter. You can leave unused pipes on the board."],
  route: ["Tap a pale yellow square next to the turtle to move it one step. You can’t move diagonally or cross nets.",
    "Plan a path to the flag before moving. Reset route gives you all your moves back."],
};

export function Guide({ activity, onPause }: { activity?: Activity; onPause: (value: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className="gg-help" aria-haspopup="dialog" onClick={() => {
      dialog.current?.showModal();
      onPause(true);
    }}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" aria-hidden>
        <circle cx="12" cy="12" r="10"/><path d="M9 9a3 3 0 1 1 4.4 2.7Q12 12.5 12 14M12 17h.01"/>
      </svg>{activity ? "Hint" : "How to play"}
    </button>
    <dialog className="gg-guide" aria-labelledby="gg-guide-title" ref={dialog} onClose={() => onPause(false)}>
      <h2 id="gg-guide-title">{activity ? activities[activity] : "How to play"}</h2>
      {activity ? tips[activity].map(text => <p key={text}>{text}</p>) : <ol>
        <li><b>Take the helm.</b> Tap the water to move. On a keyboard, focus the river and use the arrow keys or WASD.</li>
        <li><b>Pick a stop.</b> Start at Sunrise Ghat or use Set course to sail to any numbered stop. Choose Start tasks when you arrive.</li>
        <li><b>Bring wildlife back.</b> Finish three tasks at a stop and choose a project. Aim for four water and four habitat projects.</li>
        <li><b>Keep the river clean.</b> Sail over floating litter. Visitors may drop more. The counter shows what’s still in the water.</li>
      </ol>}
      {(activity === "clean" || activity === "rush" || activity === "rescue") &&
        <div className="gg-examples">
          {activity !== "rescue" && <div><img src={glove} alt=""/><b>Gloves for loose litter</b><span><Sprite index={0} /></span></div>}
          <div><img src={cutters} alt=""/><b>Cutters for green nets</b><span><Sprite index={5} /></span></div>
        </div>}
      <p className="gg-saving-tip">Wait for Saved before leaving. Unfinished puzzles and timed rounds restart when you return.</p>
      <button className="gg-primary" onClick={() => dialog.current?.close()}>Back to the river</button>
    </dialog>
  </>;
}
