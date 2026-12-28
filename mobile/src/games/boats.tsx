import Svg, { Path, G, Circle, Rect } from "react-native-svg";
export function Boat({ scale }: { scale: number }) {
  return (
    <Svg viewBox="0 0 88 108" width={88 * scale} height={108 * scale}>
      <Path fill="#044e5c" opacity=".45" d="M46 5Q81 45 62 102H34Q12 48 46 5" />
      <Path fill="#e88834" stroke="#54341f" strokeWidth="3" d="M44 2Q75 42 58 99H30Q13 42 44 2Z" />
      <Path fill="#156d81" stroke="#ffe69a" strokeWidth="3" d="M44 10Q68 45 54 94H34Q20 45 44 10Z" />
      <Path stroke="#073e50" strokeWidth="3" d="M30 42H58M30 52H58M30 62H58M32 83H56" />
      <Path stroke="#f5ae52" strokeWidth="6" d="M30 35H58M27 67H61M30 89H58" />
      <G stroke="#533626" strokeWidth="2" fill="#f9bf67">
        <Path d="M48 52 14 68 2 78 1 70 12 64Z M40 52 74 68 86 78 87 70 76 64Z" />
      </G>
      <Path d="M30 52Q44 40 58 52L53 68H35Z" fill="#fa622f" stroke="#732a20" strokeWidth="2" />
      <Circle cx="44" cy="52" r="11" fill="#ffdf80" stroke="#713a17" strokeWidth="2" />
      <Circle cx="44" cy="52" r="7" fill="#ebac41" />
    </Svg>
  );
}
export function VisitorBoat({ scale }: { scale: number }) {
  return (
    <Svg viewBox="0 0 72 120" width={72 * scale} height={120 * scale}>
      <Path
        d="M36 4Q-2 49 17 104Q36 120 55 104Q74 49 36 4Z"
        fill="#97452e"
        stroke="#57392b"
        strokeWidth="3"
      />
      <Path
        d="M36 11Q6 55 22 100Q36 110 50 100Q66 55 36 11Z"
        fill="#ac623b"
        stroke="#ffdf87"
        strokeWidth="4"
      />
      <Path d="M17 43H55M16 72H56M20 96H52" stroke="#ffcc79" strokeWidth="5" />
      {[43, 76].map((y, i) => (
        <G key={y} transform={`translate(36 ${y})`}>
          <Path d="M-13 0 -24 -6 M13 0 24 -6" stroke="#bc693e" strokeWidth="7" strokeLinecap="round" />
          <Rect x="-16" y="-7" width="32" height="20" rx="8" fill={i ? "#fff1cd" : "#e45446"} />
          <Circle cy="-2" r="10" fill="#e29962" />
          <Path d="M-10 -3Q-10 -16 1 -14Q13 -12 10 3Q5 3 0 -1Q-6 4 -10 3Z" fill="#382121" />
        </G>
      ))}
    </Svg>
  );
}
