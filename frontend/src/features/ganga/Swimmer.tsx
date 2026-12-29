import { animals } from "./campaign";
import type { swimming } from "./swimming";

type Pose = ReturnType<typeof swimming>[number];

// Overhead silhouettes share the boat's coordinate system. The joints bend
// about their attachment points, leaving the head steady through each stroke.
function Fish() {
  return <>
    <path fill="#e89343" stroke="#864a26" strokeWidth="1.6"
      d="M42 33Q28 35 25 54L42 46M58 33Q72 35 75 54L58 46" />
    <g className="fish-spine">
      <path className="fish-tail" fill="#ed8035" stroke="#84462b" strokeWidth="2"
        d="M45 58Q51 73 30 94L50 87L70 94Q49 73 55 58Z" />
      <path fill="#e6a341" stroke="#81431c" strokeWidth="2" d="M35 36Q36 50 49 74H51Q64 50 65 36Z" />
      <path fill="#ae5b23" d="M41 35Q41 49 50 64L54 36Z" />
    </g>
    <path fill="#ffcf68" stroke="#784931" strokeWidth="2" d="M35 39C31 19 45 5 50 5S69 19 65 39Q50 50 35 39" />
    <path fill="#bd702b" d="M50 8Q32 26 44 43L53 46Q58 23 50 8" />
    <path stroke="#fff4bb" strokeWidth="3" fill="none" d="M55 14Q64 26 59 38M43 29Q50 32 57 29" />
    <circle cx="40" cy="21" r="3" fill="#372d24" />
    <circle cx="60" cy="21" r="3" fill="#372d24" />
  </>;
}

function Turtle() {
  return <>
    {[-1, 1].map(side =>
      <g key={side} transform={side === 1 ? undefined : "translate(100 0) scale(-1 1)"}
        fill="#94aa58" stroke="#22503e" strokeWidth="3">
        <path className={side === 1 ? "front-left" : "front-right"} d="M38 34Q17 21 7 43Q10 53 19 47L35 44Z" />
        <path className={side === 1 ? "rear-left" : "rear-right"} d="M33 64Q14 73 16 86Q25 91 40 73Z" />
      </g>)}
    <path fill="#82994c" stroke="#234f35" strokeWidth="3"
      d="M44 31L41 16Q40 4 50 4Q60 4 59 16L56 31M43 78L51 95L56 78" />
    <path stroke="#e5dd82" strokeWidth="3" d="M45 14L48 24M55 14L52 24" />
    <circle cx="43" cy="11" r="2.4" fill="#173d36" />
    <circle cx="57" cy="11" r="2.4" fill="#173d36" />
    <ellipse cx="50" cy="55" rx="28" ry="34" fill="#bcc062" stroke="#1a4839" strokeWidth="3" />
    <ellipse cx="50" cy="54" rx="24" ry="30" fill="#466740" />
    <path fill="#688642" stroke="#aec066" strokeWidth="2"
      d="M50 26L62 37L59 46L64 56L59 68L50 81L41 68L36 56L41 46L38 37Z
         M41 46L50 41L59 46M36 56L50 61L64 56M41 68L50 71L59 68
         M28 43L38 37M27 59L36 56M33 74L41 68M72 43L62 37M73 59L64 56M67 74L59 68" />
    <path fill="none" stroke="#e1e9a4" strokeWidth="3" strokeLinecap="round" d="M34 39Q40 29 49 28" />
  </>;
}

function Dolphin() {
  return <>
    <path fill="#476675" stroke="#18465b" strokeWidth="1.5"
      d="M42 33Q27 41 26 56Q32 57 44 46M58 33Q73 41 74 56Q68 57 56 46" />
    <path className="flukes" fill="#668e9f" stroke="#194f63" strokeWidth="1.8"
      d="M46 67Q51 81 43 83Q33 86 31 96Q46 93 50 89Q54 93 69 96Q67 86 57 83Q49 81 54 67" />
    <path fill="#91afbb" stroke="#194f63" strokeWidth="1.8"
      d="M48 18L48 5Q50 1 52 5L52 18C72 27 58 57 53 77L47 77C42 57 28 27 48 18Z" />
    <path fill="#537d90" d="M50 19C33 27 46 49 50 73Q58 29 50 19" />
    <path fill="#315e70" d="M49 44Q43 51 49 60L52 48Z" />
    <path stroke="#e0ece8" strokeWidth="2" fill="none" strokeLinecap="round" d="M54 22Q62 28 58 41" />
    <ellipse cx="50" cy="26" rx="2" ry="1.2" fill="#224858" />
    <g className="breath" stroke="#d4fff5" fill="none" strokeWidth="1.6" strokeLinecap="round">
      <path d="M36 29Q29 37 21 42M64 29Q71 37 79 42M28 47L16 58M72 47L84 58" />
      <ellipse cx="50" cy="26" rx="15" ry="8" />
    </g>
  </>;
}

export function Swimmer({ pose: { kind, size } }: { pose: Pose }) {
  const index = kind === "fish" ? 0 : kind === "turtle" ? 1 : 2;
  return <svg className="gg-swimmer" role="img" aria-label={animals[index]}
    width={size} height={size} viewBox="0 0 100 100">
    {kind === "fish" ? <Fish /> : kind === "turtle" ? <Turtle /> : <Dolphin />}
  </svg>;
}
