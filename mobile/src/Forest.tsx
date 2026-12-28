import { View, StyleSheet } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Rect, Defs, LinearGradient, Stop } from "react-native-svg";
import { Motion, useMotion } from "./ui";
import { useEffect } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

export function Panda({ size = 170, wave = -1 }: { size?: number; wave?: number }) {
  const motion = useMotion();
  const angle = useSharedValue(0);
  useEffect(() => {
    angle.value =
      motion && wave >= 0
        ? withSequence(
            withTiming(-17, { duration: 130 }),
            withTiming(12, { duration: 160 }),
            withTiming(-9, { duration: 130 }),
            withTiming(0, { duration: 110 }),
          )
        : 0;
  }, [wave, angle, motion]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: angle.value + "deg" }] }));
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View
        testID="guide-paw"
        style={[StyleSheet.absoluteFill, { transformOrigin: "28% 77%" }, style]}
      >
        <Svg width={size} height={size} viewBox="0 0 180 180">
          <Path
            d="M58 127Q46 111 38 89Q31 76 22 81Q17 73 11 78Q5 80 8 88Q-2 94 9 109Q24 141 49 151"
            fill="#61392F"
          />
          <Ellipse cx="21" cy="97" rx="8" ry="7" fill="#E88A70" />
          {[10, 19, 29].map((x, i) => (
            <Circle key={x} cx={x} cy={i === 1 ? 84 : 87} r="3" fill="#E88A70" />
          ))}
        </Svg>
      </Animated.View>
      <PandaBody size={size} />
    </View>
  );
}
function PandaBody({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 180 180">
      <Path d="M122 155Q165 151 155 127Q146 107 167 107Q180 106 178 135Q174 167 132 171" fill="#BE4D2B" />
      <Path d="M152 119L177 112L179 122L154 128M154 139L176 144L170 154L147 147" fill="#FFA34C" />
      <Ellipse cx="92" cy="148" rx="48" ry="40" fill="#753B2A" />
      <Path d="M56 119Q95 131 134 119L125 143L103 141L81 160L64 141Z" fill="#FFBB2B" />
      <Path d="M111 140Q140 134 146 159Q126 161 111 140" fill="#FFD055" />
      <G transform="rotate(-6 94 78)">
        <Path
          d="M40 59Q25 9 42 13Q65 16 76 40M114 39Q140 8 151 15Q160 21 146 66"
          fill="#E47436"
          stroke="#FFF5CD"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <Path d="M45 53Q35 17 45 23L66 41M125 40Q152 11 144 37L139 53" fill="#633027" />
        <Path
          d="M28 82L21 85Q24 73 32 64Q39 34 82 30L78 23L94 27L106 22L104 30Q146 34 156 75L164 86L158 85L164 99L156 97Q144 134 93 134Q42 135 29 98L21 102Z"
          fill="#E97136"
        />
        <Path
          d="M34 65Q45 48 68 49Q57 75 78 92L69 118Q31 115 30 89L41 92L33 81L44 83Q34 76 34 65M150 65Q139 48 116 49Q127 75 106 92L115 118Q153 115 154 89L143 92L151 81L140 83Q150 76 150 65"
          fill="#FFF5DF"
        />
        <Path
          d="M44 69Q64 55 76 80L57 115Q40 90 44 69M140 69Q120 55 108 80L127 115Q144 90 140 69"
          fill="#9D4129"
        />
        {[62, 122].map((x) => (
          <G key={x}>
            <Ellipse cx={x} cy="54" rx="11" ry="6" fill="#FFF5DF" />
            <Ellipse cx={x} cy="80" rx="9" ry="11" fill="#302528" />
            <Circle cx={x - 3} cy="76" r="3.5" fill="white" />
            <Ellipse cx={x} cy="98" rx="9" ry="4.5" fill="#FC9C7A" />
          </G>
        ))}
        <Ellipse cx="92" cy="106" rx="28" ry="22" fill="#FFF5DF" />
        <Path d="M79 96Q77 90 93 90Q111 90 104 98Q91 112 79 96" fill="#322524" />
        <Path d="M82 108Q92 115 102 108Q100 121 92 121Q84 121 82 108" fill="#713126" />
        <Path d="M86 117Q92 112 98 117Q92 125 86 117" fill="#F4756F" />
        <Path d="M97 29Q112 2 132 8Q121 31 97 29" fill="#298157" />
        <Path d="M97 29Q95 8 78 5Q74 26 97 29" fill="#7FBC48" />
      </G>
      <Ellipse cx="121" cy="164" rx="18" ry="12" fill="#57372B" />
    </Svg>
  );
}
function Pine({ x, y, k, color }: { x: number; y: number; k: number; color: string }) {
  return (
    <G transform={`translate(${x},${y}) scale(${k})`}>
      <Path d="M-3 0L-3 -55H3V0" fill="#456450" />
      <Path
        d="M0 -97L-21 -60L-12 -61L-29 -38L-17 -40L-36 -13Q0 -4 36 -13L17 -40L29 -38L12 -61L21 -60Z"
        fill={color}
      />
    </G>
  );
}
export function Forest({ side = false }: { side?: boolean }) {
  return (
    <View
      style={[
        side ? StyleSheet.absoluteFill : { height: 217 },
        { overflow: "hidden", borderRadius: 30, backgroundColor: "#C6EDDF" },
      ]}
      pointerEvents="none"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 380 220"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop stopColor="#ACE5DC" />
            <Stop offset="1" stopColor="#FFF4C4" />
          </LinearGradient>
        </Defs>
        <Rect width={380} height={220} fill="url(#sky)" />
        <Circle cx={side ? 303 : 267} cy="61" r="41" fill="#FFF7CC" />
        <Circle cx={side ? 303 : 267} cy="61" r="33" fill="#FFDC74" />
        <Path
          opacity={side ? 0 : 1}
          d="M24 43Q25 32 40 34Q55 11 74 35Q89 34 92 43ZM294 81Q301 67 312 70Q321 50 340 67Q353 66 359 81Z"
          fill="#FFFDF3"
        />
        <Path d="M0 107Q64 71 130 116L195 81L232 111L303 83L380 105V220H0" fill="#83CCAC" />
        <Path d="M0 98Q94 114 153 154Q292 113 380 115V220H0" fill="#50AE88" />
        {[0, 35, 66, 85, 300, 328, 369].map((x, i) =>
          side && i < 4 ? null : (
            <Pine
              key={x}
              x={x}
              y={172}
              k={[1.45, 1.1, 0.71, 0.45, 0.55, 0.96, 1.4][i]}
              color={i % 2 ? "#268067" : "#389775"}
            />
          ),
        )}
        <Path d="M0 133Q112 170 195 152T380 138V220H0" fill="#95CC68" />
        <Path d="M0 178Q171 138 380 176V220H0" fill="#5EA955" />
        <Path
          d="M0 150Q27 145 32 172Q59 142 68 185Q97 159 118 203L244 215Q299 172 327 186Q337 160 355 168Q355 146 380 141V220H0"
          fill="#207858"
        />
        {[
          [21, 179],
          [side ? 177 : 102, 52],
          [322, 147],
          [351, 184],
          [80, 150],
        ].map(([x, y]) => (
          <Path
            key={x}
            transform={`translate(${x},${y})`}
            d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10"
            fill="#FFFAB9"
          />
        ))}
      </Svg>
      <Motion
        style={{ position: "absolute", bottom: 3, ...(side ? { right: "1%" } : { alignSelf: "center" }) }}
      >
        <Panda size={side ? 142 : 185} />
      </Motion>
      <Svg
        width="100%"
        height={47}
        viewBox="0 0 380 47"
        preserveAspectRatio="none"
        style={{ position: "absolute", bottom: 0 }}
      >
        <Path
          d="M0 12Q44 6 75 37Q93 15 121 32Q144 12 177 25Q214 6 242 31Q273 10 302 24Q316 -3 343 19Q361 6 380 12V47H0"
          fill="#125A48"
        />
        {[17, 70, 112, 172, 253, 309, 362].map((x, i) => (
          <G key={x} transform={`translate(${x},${i % 2 ? 38 : 25}) rotate(${i % 2 ? 20 : -18})`}>
            <Path
              d="M0 12Q-22 2 -15 -9Q1 -5 0 12M0 12Q0 -6 17 -8Q16 10 0 12"
              fill={i % 2 ? "#61B976" : "#3F9A6A"}
            />
            {i % 3 === 0 && (
              <>
                <Path
                  d="M0 -6C-20 -18 -6 -23 0 -14C6 -24 20 -17 6 -8C17 1 4 8 0 -3C-11 6 -16 -6 0 -6"
                  fill="#FFBA51"
                />
                <Circle cy="-8" r="3" fill="#F96C43" />
              </>
            )}
          </G>
        ))}
      </Svg>
    </View>
  );
}
