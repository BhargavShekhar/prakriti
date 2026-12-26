import { useState } from "react";
import { View } from "react-native";
import { MapPin } from "lucide-react-native";
import { type Cell, useData } from "./api";
import { Chip, Hint, Loading, Page, T, Title, s, c } from "./ui";
import { AreaMap } from "./MapView";
import { categories } from "./Observe";

export function Discoveries() {
  const [filter, set] = useState("");
  const quiz = filter === "quiz";
  const data = useData<{ observations: Cell[]; quizzes: Cell[] }>(
    "map" + (filter && !quiz ? "?category=" + filter : ""),
  );
  const cells = quiz ? data.data?.quizzes : data.data?.observations;
  const count = cells?.reduce((sum, p) => sum + p.count, 0) ?? 0;
  return (
    <Page>
      <Title>Discovery map</Title>
      <Hint>
        Pins show areas about 1 km across. Researchers can hide sensitive finds. Tap a pin for details.
      </Hint>
      <View style={s.row}>
        <Chip title="Finds" active={!quiz} onPress={() => set("")} />
        <Chip title="Quizzes" active={quiz} onPress={() => set("quiz")} />
      </View>
      {!quiz && (
        <View style={s.wrap}>
          {Object.entries({ "": "All", ...categories }).map(([id, title]) => (
            <Chip key={id} title={title} active={filter === id} onPress={() => set(id)} />
          ))}
        </View>
      )}
      {!cells ? (
        <Loading {...data} />
      ) : !cells.length ? (
        <View style={[s.card, s.center]}>
          <MapPin size={38} color={c.green} />
          <T bold>No areas to show yet</T>
          <Hint>
            {quiz
              ? "An area needs at least three quiz attempts."
              : "When explorers add a location, their finds can appear here."}
          </Hint>
        </View>
      ) : (
        <>
          <View style={{ height: 350, overflow: "hidden", borderRadius: 24, backgroundColor: c.mint }}>
            <AreaMap key={filter} cells={cells} />
          </View>
          <T bold>
            {count} {quiz ? "quiz attempts" : count === 1 ? "find" : "finds"} · {cells.length}{" "}
            {cells.length === 1 ? "area" : "areas"}
          </T>
        </>
      )}
    </Page>
  );
}
