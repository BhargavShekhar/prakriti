import { ActivityIndicator, Image, View } from "react-native";
import { T, c, s } from "../ui";

export function GameCover({ river = false }: { river?: boolean }) {
  return (
    <View style={[s.center, { flex: 1, overflow: "hidden", backgroundColor: c.forest }]}>
      <Image
        source={river ? require("../../assets/games/ghats.png") : require("../../assets/games/valley.jpg")}
        style={{ position: "absolute", width: "100%", height: "100%", opacity: 0.43 }}
      />
      <T bold color={c.gold} size={13}>
        {river ? "RIVER EXPEDITION" : "ECHOES OF THE MOUNTAINS"}
      </T>
      <T bold color={c.cream} size={26}>
        {river ? "Save the Ganga" : "Whisperveil Valley"}
      </T>
      <ActivityIndicator color={c.gold} style={{ marginVertical: 10 }} />
      <T color={c.cream}>{river ? "Getting the boat ready…" : "Following the fireflies…"}</T>
    </View>
  );
}
