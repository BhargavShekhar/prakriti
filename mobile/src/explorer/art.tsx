import { memo } from "react";
import Svg, { Circle, Ellipse, Path, G, Rect } from "react-native-svg";
import { scarves, type Avatar, type Badge } from "./rewards";

const paper = "#fff3cf",
  ink = "#183f37",
  gold = "#ffbe39",
  aqua = "#60d5c3",
  rust = "#e46539",
  lime = "#9dd459";
export const Portrait = memo(function Portrait({ avatar, size = 62 }: { avatar: Avatar; size?: number }) {
  const panda = avatar.animal === "Red panda",
    owl = avatar.animal === "Owl";
  const fur = panda ? "#df5827" : owl ? "#146a66" : "#9e583c";
  const dark = panda ? "#803521" : owl ? "#103f40" : "#573329";
  const scarf = scarves[avatar.scarf];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={49} fill={panda ? "#ffdf98" : owl ? "#ffcca5" : "#ade1d7"} />
      <Path d="M21 89Q23 65 49 65Q76 65 79 89Q51 109 21 89" fill={dark} />
      {[false, true].map((right) => (
        <G key={String(right)} transform={right ? "translate(100 0) scale(-1 1)" : undefined}>
          {owl ? (
            <Path d="M18 41L13 10Q28 12 43 28" fill={dark} />
          ) : panda ? (
            <>
              <Path d="M15 46Q2 0 23 11L43 28" fill={fur} stroke={paper} strokeWidth={4} />
              <Path d="M19 37Q11 9 25 20L35 30" fill={dark} />
            </>
          ) : (
            <>
              <Circle cx={19} cy={36} r={12} fill={fur} />
              <Circle cx={19} cy={36} r={7} fill={dark} />
            </>
          )}
        </G>
      ))}
      <Path d="M49 18Q83 16 88 49L92 58L87 57Q83 77 50 79Q17 77 13 57L8 58L12 49Q17 19 49 18" fill={fur} />
      {owl ? (
        <Path d="M50 37C5 11 8 73 50 75C92 73 95 11 50 37" fill={paper} />
      ) : panda ? (
        <Path
          d="M16 43Q21 31 32 32L39 64Q50 48 61 64L68 32Q79 31 84 43L77 45L88 56Q80 74 50 74Q20 74 12 56L23 45"
          fill={paper}
        />
      ) : (
        <Ellipse cx={50} cy={61} rx={32} ry={15} fill="#ffd696" />
      )}
      {[false, true].map((right) => (
        <G key={String(right)} transform={right ? "translate(100 0) scale(-1 1)" : undefined}>
          {panda && (
            <>
              <Path d="M21 45Q33 35 41 48L33 65Q20 58 21 45" fill={dark} />
              <Ellipse cx={34} cy={34} rx={7} ry={4} fill={paper} />
            </>
          )}
          {owl && <Circle cx={33} cy={48} r={13} fill={gold} />}
          <Ellipse cx={33} cy={48} rx={owl ? 9 : 5} ry={owl ? 10 : 6} fill="#241f22" />
          <Circle cx={31} cy={46} r={2} fill="white" />
          <Ellipse cx={25} cy={60} rx={5} ry={2.7} fill="#ff9874" />
        </G>
      ))}
      {owl ? (
        <Path d="M43 56L50 50L57 56L50 66Z" fill="#e4732f" />
      ) : (
        <>
          <Ellipse cx={50} cy={61} rx={13} ry={10} fill={paper} />
          <Path d="M43 55Q50 51 57 55Q55 61 50 61Q45 61 43 55" fill="#302520" />
          <Path
            d="M44 62Q47 66 50 62Q53 66 56 62"
            stroke={dark}
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      <Path d="M22 71Q49 82 78 71L72 82L56 84L45 95L27 82Z M64 81Q76 75 81 87Q69 90 64 81" fill={scarf} />
      <Path d="M31 78L45 89L53 82" fill="none" stroke={paper} strokeWidth={2} />
      <Path
        d="M50 23Q31 24 34 11Q48 9 50 23M50 23Q47 5 64 6Q65 19 50 23"
        fill={lime}
        stroke={ink}
        strokeWidth={1.6}
      />
    </Svg>
  );
});

function Emblem({ id }: { id: Badge }) {
  switch (id) {
    case "lens":
      return (
        <>
          <Path
            d="M26 40H36L40 32H60L65 40H74Q80 40 80 46V66Q80 71 74 71H26Q20 71 20 66V46Q20 40 26 40"
            fill={paper}
          />
          <Rect x={20} y={49} width={60} height={14} fill={rust} />
          <Circle cx={50} cy={55} r={18} fill={ink} stroke={gold} strokeWidth={3} />
          <Circle cx={70} cy={45} r={3} fill={ink} />
          <Path d="M40 64Q34 46 60 44Q64 67 40 64" fill={lime} />
          <Path d="M39 65L54 51" stroke={ink} strokeWidth={3} />
        </>
      );
    case "leaf":
      return (
        <>
          <Path d="M20 40Q37 37 50 47Q64 37 80 40V71Q67 68 50 78Q35 69 20 71" fill={gold} />
          <Path d="M25 34Q41 36 50 47Q59 36 75 34V65Q61 65 50 74Q39 65 25 65" fill={paper} />
          <Path d="M50 72V45M30 50L42 55M30 58L42 63M58 58L70 52" stroke="#a76a39" strokeWidth={3} />
          <Path
            d="M50 47Q29 43 33 22Q53 24 50 47Q48 24 70 22Q72 41 50 47"
            fill={lime}
            stroke={ink}
            strokeWidth={2}
          />
        </>
      );
    case "peak":
      return (
        <>
          <Circle cx={64} cy={36} r={14} fill={gold} />
          <Path d="M17 63L42 25L59 51L68 40L84 65Q55 91 17 63" fill="#81c5cf" />
          <Path d="M26 49L42 25L56 47L45 42L39 50L36 43M58 53L68 40L78 56L68 51" fill={paper} />
          <Path d="M20 65Q52 45 79 66Q49 93 20 65" fill={lime} />
          <Path d="M26 73L40 48L54 73M46 76L63 54L74 70Q63 83 46 76" fill={ink} />
        </>
      );
    case "fire":
      return (
        <>
          <Path d="M25 65L72 76M75 65L28 76" stroke={paper} strokeWidth={7} strokeLinecap="round" />
          <Path d="M49 68Q20 63 32 36L40 44Q52 32 45 17Q64 23 62 43L70 33Q84 62 49 68" fill={rust} />
          <Path d="M50 69Q32 62 45 47L48 53L55 38Q72 60 50 69" fill={gold} />
          <Path d="M50 68Q43 63 52 55Q59 65 50 68" fill={paper} />
        </>
      );
    case "wing":
      return (
        <>
          <Path d="M21 72L76 55" stroke={gold} strokeWidth={5} strokeLinecap="round" />
          <Path d="M29 61Q47 48 49 33Q55 19 69 29Q78 42 65 49Q57 67 29 61" fill="#f69245" />
          <Path d="M26 64Q56 51 58 35Q60 55 42 61L19 71" fill={aqua} />
          <Path d="M19 63Q22 44 44 42L32 27Q56 31 54 46Q41 62 19 63" fill="#39b3c2" />
          <Path d="M23 57L41 48M30 43L40 45" stroke={paper} strokeWidth={3} />
          <Circle cx={63} cy={33} r={4} fill={ink} />
          <Path d="M69 34L86 40L69 42" fill={paper} />
        </>
      );
    case "fish":
      return (
        <>
          <Path d="M31 47Q47 19 75 46Q56 76 31 55L18 66L18 35Z" fill={gold} />
          <Path d="M53 47Q38 41 37 56Q48 59 53 47M36 41L39 28L57 33" fill={rust} />
          <Circle cx={63} cy={44} r={4} fill={ink} />
          <Circle cx={77} cy={32} r={4} fill={paper} />
          <Path d="M24 69Q32 62 41 69T58 69T75 69" stroke={aqua} strokeWidth={5} fill="none" />
        </>
      );
    case "turtle":
      return (
        <>
          <Path
            d="M41 37Q20 21 23 48L30 45L39 47M55 39Q51 13 72 19L67 39M60 55Q81 51 78 72L58 66M37 61L25 78Q43 81 47 62"
            fill={aqua}
          />
          <Circle cx={72} cy={38} r={10} fill={lime} />
          <Circle cx={75} cy={36} r={2.6} fill={ink} />
          <Ellipse
            cx={46}
            cy={51}
            rx={24}
            ry={18}
            transform="rotate(-28 46 51)"
            fill="#53b65e"
            stroke={paper}
            strokeWidth={3}
          />
          <Path d="M35 51L43 41L54 43L57 53L47 61L37 59Z" fill={lime} stroke={ink} strokeWidth={2} />
        </>
      );
    case "boat":
      return (
        <>
          <Circle cx={62} cy={36} r={14} fill={gold} />
          <Path d="M48 20V54H23ZM54 32L72 54H54Z" fill={paper} />
          <Path d="M18 58H82L69 71H31Z" fill={rust} />
          <Path d="M23 70Q32 63 41 70T59 70T77 70" stroke={aqua} strokeWidth={5} fill="none" />
        </>
      );
    case "lotus":
      return (
        <>
          <Path d="M50 74Q25 83 16 61Q45 57 50 74Q57 58 84 61Q70 83 50 74" fill={lime} />
          <Path d="M50 65Q22 68 19 34Q43 36 50 65Q58 36 81 34Q78 68 50 65" fill="#ff967e" />
          <Path d="M50 66Q25 49 50 19Q76 49 50 66" fill={paper} />
          <Path d="M50 66Q36 58 50 39Q65 58 50 66" fill={gold} />
        </>
      );
  }
}
export const Patch = memo(function Patch({ id, size = 78 }: { id: Badge; size?: number }) {
  const mountain = ["peak", "fire", "wing"].includes(id);
  const bg = mountain ? "#294872" : id === "lens" || id === "leaf" ? "#215d40" : "#11636a";
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={49} fill={ink} />
      <Circle cx={50} cy={50} r={45} fill={bg} stroke={gold} strokeWidth={4} />
      <Circle cx={50} cy={50} r={40} fill="none" stroke={paper} strokeDasharray="3 4" strokeWidth={1.5} />
      <Emblem id={id} />
    </Svg>
  );
});
