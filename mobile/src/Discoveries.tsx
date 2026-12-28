import { useMemo, useState } from "react";
import { View } from "react-native";
import { type Cell, type Pack, useData } from "./api";
import { Chip, Hint, Loading, Page, T, Title, s, c } from "./ui";
import { Tool } from "./games/shared";
import { AreaMap } from "./MapView";
import { categories } from "./Observe";

export function Discoveries() {
  const packs = useData<Pack[]>("packs");
  const [pack, choose] = useState("");
  const [filter, set] = useState("");
  const [mode, show] = useState("Both");
  const [list, expand] = useState(false);
  const query = [
    pack && "pack=" + encodeURIComponent(pack),
    filter && mode !== "Quizzes" && "category=" + filter,
  ]
    .filter(Boolean)
    .join("&");
  const data = useData<{ observations: Cell[]; quizzes: Cell[] }>("map" + (query ? "?" + query : ""));
  const cells = useMemo(() => {
    const areas = new Map<string, Cell>();
    if (mode !== "Quizzes")
      for (const cell of data.data?.observations ?? []) areas.set(cell.lat + "," + cell.lng, cell);
    if (mode !== "Finds")
      for (const q of data.data?.quizzes ?? []) {
        const key = q.lat + "," + q.lng;
        areas.set(key, { ...(areas.get(key) ?? { lat: q.lat, lng: q.lng, count: 0 }), quizCount: q.count });
      }
    return [...areas.values()];
  }, [data.data, mode]);
  return (
    <Page>
      <Title>Discovery map</Title>
      <Hint>
        Pins show areas about 1 km across. Researchers can hide sensitive finds. Quiz areas need at least
        three attempts.
      </Hint>
      <View style={s.wrap}>
        {["Both", "Finds", "Quizzes"].map((m) => (
          <Chip key={m} title={m} active={mode === m} onPress={() => show(m)} />
        ))}
      </View>
      {packs.error ? (
        <Tool title="Retry nature packs" onPress={packs.retry} />
      ) : (
        <View style={s.wrap}>
          <Chip title="All packs" active={!pack} onPress={() => choose("")} />
          {packs.data?.map((p) => (
            <Chip key={p.slug} active={pack === p.slug} title={p.name} onPress={() => choose(p.slug)} />
          ))}
        </View>
      )}
      {mode !== "Quizzes" && (
        <View style={s.wrap}>
          {Object.entries({ "": "All finds", ...categories }).map(([id, title]) => (
            <Chip key={id} active={filter === id} title={title} onPress={() => set(id)} />
          ))}
        </View>
      )}
      {!data.data ? (
        <Loading {...data} />
      ) : !cells.length ? (
        <T>No areas match these filters yet.</T>
      ) : (
        <>
          <T bold>
            {cells.reduce((n, p) => n + p.count, 0)} finds ·{" "}
            {cells.reduce((n, p) => n + (p.quizCount ?? 0), 0)} quiz attempts
          </T>
          <Tool
            title={(list ? "Hide" : "List") + " map areas (" + cells.length + ")"}
            onPress={() => expand(!list)}
          />
          {list &&
            cells.map((p, i) => (
              <View key={i} style={s.group}>
                <T bold>
                  Area {i + 1} · {p.count} finds · {p.quizCount ?? 0} quiz attempts
                </T>
                {p.byCategory && (
                  <Hint>
                    {Object.entries(p.byCategory)
                      .map(([k, n]) => k.toLowerCase() + " · " + n)
                      .join(", ")}
                  </Hint>
                )}
              </View>
            ))}
          <View style={{ height: 350, overflow: "hidden", borderRadius: 18, backgroundColor: c.mint }}>
            <AreaMap key={query + mode} cells={cells} />
          </View>
        </>
      )}
    </Page>
  );
}
