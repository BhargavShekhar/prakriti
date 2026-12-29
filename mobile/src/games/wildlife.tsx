import { View } from "react-native";
import Svg, { Circle, Ellipse, G, Path } from "react-native-svg";
import { animals } from "./campaign";
import { swimming } from "./swimming";

// Draw from above, nose towards the top of a 100-unit square, like the boats.
const fishBody = (
  <>
    <Path fill="#da843a" d="M41 35Q25 38 26 55L43 46M59 35Q75 38 74 55L57 46" />
    <Path fill="#ffc867" stroke="#784931" strokeWidth="3" d="M50 5C27 16 33 47 50 76C67 47 73 16 50 5Z" />
    <Path fill="#b66529" d="M50 9Q30 28 50 69Q57 23 50 9" />
    <Path stroke="#fff4bb" strokeWidth="4" fill="none" d="M55 16Q64 27 56 48" />
    <Circle cx="40" cy="21" r="3" fill="#372d24" />
    <Circle cx="60" cy="21" r="3" fill="#372d24" />
  </>
);
function Fish({ stroke }: { stroke: number }) {
  return (
    <G opacity={0.9}>
      <Path
        transform={`rotate(${stroke * 26} 50 59)`}
        fill="#f39243"
        stroke="#84462b"
        strokeWidth="2"
        d="M45 58Q51 73 30 94L50 88L70 94Q49 73 55 58Z"
      />
      {fishBody}
    </G>
  );
}

const shell = (
  <>
    <Path
      fill="#82994c"
      stroke="#234f35"
      strokeWidth="3"
      d="M44 31L41 16Q40 4 50 4Q60 4 59 16L56 31M43 78L51 95L56 78"
    />
    <Path stroke="#e5dd82" strokeWidth="3" d="M45 14L48 24M55 14L52 24" />
    <Circle cx="43" cy="11" r="2.4" fill="#173d36" />
    <Circle cx="57" cy="11" r="2.4" fill="#173d36" />
    <Ellipse cx="50" cy="55" rx="28" ry="34" fill="#bcc062" stroke="#1a4839" strokeWidth="3" />
    <Ellipse cx="50" cy="54" rx="24" ry="30" fill="#466740" />
    <Path
      fill="#688642"
      stroke="#aec066"
      strokeWidth="2"
      d="M50 26L62 37L59 46L64 56L59 68L50 81L41 68L36 56L41 46L38 37Z
         M41 46L50 41L59 46M36 56L50 61L64 56M41 68L50 71L59 68
         M28 43L38 37M27 59L36 56M33 74L41 68M72 43L62 37M73 59L64 56M67 74L59 68"
    />
    <Path fill="none" stroke="#e1e9a4" strokeWidth="3" strokeLinecap="round" d="M34 39Q40 29 49 28" />
  </>
);
function Turtle({ stroke }: { stroke: number }) {
  return (
    <>
      {[-1, 1].map((side) => (
        <G
          key={side}
          transform={side === 1 ? undefined : "translate(100 0) scale(-1 1)"}
          fill="#94aa58"
          stroke="#22503e"
          strokeWidth="3"
        >
          <Path transform={`rotate(${side * stroke * 31} 32 39)`} d="M38 34Q17 21 7 43Q10 53 19 47L35 44Z" />
          <Path transform={`rotate(${-side * stroke * 19} 35 70)`} d="M33 64Q14 73 16 86Q25 91 40 73Z" />
        </G>
      ))}
      {shell}
    </>
  );
}

const dolphinBody = (
  <>
    <Path
      fill="#507985"
      stroke="#18465b"
      strokeWidth="1.5"
      d="M42 33Q27 41 26 56Q32 57 44 46M58 33Q73 41 74 56Q68 57 56 46"
    />
    <Path
      fill="#91afbb"
      stroke="#194f63"
      strokeWidth="1.8"
      d="M48 18L48 5Q50 1 52 5L52 18C72 27 58 57 53 77L47 77C42 57 28 27 48 18Z"
    />
    <Path fill="#537d90" d="M50 19C33 27 46 49 50 73Q58 29 50 19" />
    <Path fill="#315e70" d="M49 44Q43 51 49 60L52 48Z" />
    <Path stroke="#e0ece8" strokeWidth="2" fill="none" strokeLinecap="round" d="M54 22Q62 28 58 41" />
    <Ellipse cx="50" cy="26" rx="2" ry="1.2" fill="#224858" />
  </>
);
function Dolphin({ stroke, surface }: { stroke: number; surface: number }) {
  return (
    <>
      <G opacity={0.42 + surface * 0.58}>
        <G transform={`translate(0 67) scale(1 ${0.89 + stroke * 0.17}) translate(0 -67)`}>
          <Path
            fill="#668e9f"
            stroke="#194f63"
            strokeWidth="1.8"
            d="M46 67Q51 81 43 83Q33 86 31 96Q46 93 50 89Q54 93 69 96Q67 86 57 83Q49 81 54 67"
          />
        </G>
        {dolphinBody}
      </G>
      <G opacity={surface * 0.85} stroke="#d4fff5" fill="none" strokeWidth="1.8" strokeLinecap="round">
        <Path d="M36 29Q29 37 21 42M64 29Q71 37 79 42M28 47L16 58M72 47L84 58" />
        <Ellipse cx="50" cy="26" rx={11 + 8 * surface} ry={5 + 4 * surface} />
      </G>
    </>
  );
}

type Props = {
  wildlife: number;
  seconds: number;
  scale: number;
  top: number;
  height: number;
};
export function Wildlife({ wildlife, seconds, scale, top, height }: Props) {
  return swimming(wildlife, seconds).map(({ id, kind, x, y, angle, size, stroke, surface }) => {
    const width = size * scale;
    const yPos = y * scale - width / 2;
    if (yPos + width < top || yPos > top + height) return null;
    return (
      <View
        key={id}
        accessible
        accessibilityLabel={animals[kind === "fish" ? 0 : kind === "turtle" ? 1 : 2]}
        style={{
          position: "absolute",
          left: x * scale - width / 2,
          top: yPos,
          transform: [{ rotate: angle + "rad" }],
        }}
      >
        <Svg viewBox="0 0 100 100" width={width} height={width}>
          {kind === "fish" ? (
            <Fish stroke={stroke} />
          ) : kind === "turtle" ? (
            <Turtle stroke={stroke} />
          ) : (
            <Dolphin stroke={stroke} surface={surface} />
          )}
        </Svg>
      </View>
    );
  });
}
