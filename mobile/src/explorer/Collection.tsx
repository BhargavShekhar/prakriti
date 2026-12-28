import { useState } from "react";
import { View } from "react-native";
import { Check, ChevronRight, LockKeyhole, Pencil, BookOpen } from "lucide-react-native";
import { Btn, c, Hint, s, T, Tap, Title } from "../ui";
import { Live, Sheet } from "../games/shared";
import { Panda } from "../Forest";
import { Portrait, Patch } from "./art";
import { usePassport } from "./passport";
import { animals, badges, ids, level, scarves, type Badge, type Avatar } from "./rewards";
import { Motion, feedback, Trail } from "./motion";

export function AccountPortrait() {
  const { avatar } = usePassport();
  return <Portrait avatar={avatar} size={42} />;
}
export function CollectionLink({ open }: { open: () => void }) {
  const { earned, ready } = usePassport();
  const rank = level(earned.length);
  return (
    <Tap
      onPress={open}
      label="My badges and avatar"
      style={[
        s.row,
        {
          paddingHorizontal: 19,
          marginHorizontal: -20,
          marginTop: -16,
          paddingVertical: 7,
          backgroundColor: "#f5edd5",
        },
      ]}
    >
      {earned.length ? (
        <Patch id={earned[earned.length - 1]} size={44} />
      ) : (
        <View style={[s.center, { width: 44 }]}>
          <BookOpen size={28} color={c.green} />
        </View>
      )}
      <View style={[s.grow, { gap: 3 }]}>
        <T bold size={16}>
          My badges
        </T>
        {ready && (
          <T color={c.muted} size={14}>
            Level {rank.number} · {rank.name}
          </T>
        )}
      </View>
      {ready && (
        <T bold>
          {earned.length} of {ids.length}
        </T>
      )}
      <ChevronRight color={c.green} size={20} />
    </Tap>
  );
}
const tips = [
  "Look under a leaf. Can you see the tiny paths its veins make?",
  "Watch a bird from a distance. What shape is its beak?",
  "Listen for a minute. Can you hear two different bird calls?",
  "Study a tree’s bark. Does it look like scales, stripes or a puzzle?",
];
function Guide() {
  const [index, set] = useState(-1);
  return (
    <Tap
      onPress={() => set((i) => (i + 1) % tips.length)}
      label={(tips[index] ?? "Hello, explorer!") + " Tap for another field tip."}
      style={[
        s.row,
        { paddingHorizontal: 10, backgroundColor: c.mint, borderRadius: 18, overflow: "hidden" },
      ]}
    >
      <View style={{ marginTop: 7 }}>
        <Panda size={88} wave={index} />
      </View>
      <View style={[s.grow, { paddingVertical: 10, gap: 3 }]}>
        <T bold size={14} color={c.green}>
          {index < 0 ? "Tap for a field tip" : "Another field tip"}
        </T>
        <Live>{tips[index] ?? "Ready for a closer look at nature?"}</Live>
      </View>
    </Tap>
  );
}
function Editor({ close }: { close: () => void }) {
  const { avatar, setAvatar } = usePassport();
  const [draft, change] = useState(avatar);
  function choose(choice: Partial<Avatar>) {
    feedback("choose");
    change({ ...draft, ...choice });
  }
  return (
    <Sheet title="My avatar" close={close}>
      <Motion key={draft.animal} style={s.center}>
        <Portrait avatar={draft} size={142} />
      </Motion>
      <T bold size={18}>
        Choose an explorer
      </T>
      <View style={[s.row, { alignItems: "flex-start" }]}>
        {animals.map((animal) => {
          const selected = animal === draft.animal;
          return (
            <Tap
              key={animal}
              label={animal}
              selected={selected}
              onPress={() => choose({ animal })}
              style={[
                s.grow,
                s.center,
                {
                  paddingVertical: 8,
                  gap: 6,
                  borderRadius: 16,
                  backgroundColor: selected ? c.mint : "transparent",
                  borderWidth: 2,
                  borderColor: selected ? c.green : "transparent",
                },
              ]}
            >
              <Portrait avatar={{ ...draft, animal }} size={60} />
              <T bold center size={14}>
                {animal}
              </T>
            </Tap>
          );
        })}
      </View>
      <T bold size={18}>
        Scarf · {draft.scarf}
      </T>
      <View style={[s.row, { justifyContent: "space-around" }]}>
        {(Object.keys(scarves) as Avatar["scarf"][]).map((scarf) => {
          const selected = scarf === draft.scarf;
          return (
            <Tap
              key={scarf}
              selected={selected}
              label={scarf + " scarf"}
              onPress={() => choose({ scarf })}
              style={[
                s.center,
                {
                  width: 54,
                  height: 54,
                  borderRadius: 27,
                  borderColor: selected ? c.ink : "transparent",
                  borderWidth: 2,
                },
              ]}
            >
              <View
                style={[
                  s.center,
                  { width: 44, height: 44, borderRadius: 22, backgroundColor: scarves[scarf] },
                ]}
              >
                {selected && <Check color={c.forest} strokeWidth={3} />}
              </View>
            </Tap>
          );
        })}
      </View>
      <Btn
        title="Save avatar"
        onPress={() => {
          setAvatar(draft);
          close();
        }}
      />
    </Sheet>
  );
}
export function Collection({ name }: { name: string }) {
  const { avatar, earned, error, ready } = usePassport();
  const [editing, edit] = useState(false);
  const [detail, select] = useState<Badge>();
  const rank = level(earned.length);
  const left = rank.next - earned.length;
  return (
    <>
      <View
        style={[
          s.row,
          {
            marginHorizontal: -20,
            marginTop: -10,
            paddingHorizontal: 18,
            paddingVertical: 18,
            gap: 16,
            backgroundColor: "#f5edd5",
          },
        ]}
      >
        <Tap
          disabled={!ready}
          onPress={() => edit(true)}
          label={"Edit avatar, " + avatar.animal + ", " + avatar.scarf + " scarf"}
        >
          <Portrait avatar={avatar} size={94} />
          <View
            style={[
              s.center,
              {
                position: "absolute",
                right: 0,
                bottom: 0,
                backgroundColor: c.forest,
                borderRadius: 18,
                width: 32,
                height: 32,
              },
            ]}
          >
            <Pencil size={16} color={c.cream} />
          </View>
        </Tap>
        <View style={[s.grow, { gap: 6 }]}>
          <Title>{name}</Title>
          {ready && (
            <>
              <T bold size={16}>
                Level {rank.number} · {rank.name}
              </T>
              <Trail fraction={earned.length / ids.length} label="Badge collection" />
              <Hint>
                {rank.next
                  ? left + " more " + (left === 1 ? "badge" : "badges") + " to level " + (rank.number + 1)
                  : "All badges collected!"}
              </Hint>
            </>
          )}
        </View>
      </View>
      {!!error && (
        <T color={c.red} size={14}>
          {error}
        </T>
      )}
      <View style={[s.row, { justifyContent: "space-between", flexWrap: "wrap" }]}>
        <Title>My badges</Title>
        {ready && (
          <T bold>
            {earned.length} of {ids.length} earned
          </T>
        )}
      </View>
      {ready && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 15 }}>
          {ids.map((id) => {
            const unlocked = earned.includes(id);
            return (
              <Tap
                key={id}
                label={badges[id][0] + (unlocked ? ", earned" : ", locked") + ". View badge"}
                onPress={() => select(id)}
                style={{ width: "33.33%", alignItems: "center", paddingHorizontal: 3, gap: 5 }}
              >
                <View>
                  <View style={{ opacity: unlocked ? 1 : 0.45 }}>
                    <Patch id={id} />
                  </View>
                  <View
                    style={[
                      s.center,
                      {
                        position: "absolute",
                        right: 0,
                        bottom: 0,
                        width: 24,
                        height: 24,
                        borderWidth: 2,
                        borderColor: c.cream,
                        borderRadius: 14,
                        backgroundColor: unlocked ? c.green : c.muted,
                      },
                    ]}
                  >
                    {unlocked ? (
                      <Check color={c.white} size={14} strokeWidth={3} />
                    ) : (
                      <LockKeyhole size={13} color={c.white} />
                    )}
                  </View>
                </View>
                <T center size={14} bold color={unlocked ? c.ink : c.muted}>
                  {badges[id][0]}
                </T>
              </Tap>
            );
          })}
        </View>
      )}
      <Guide />
      <Hint>Your avatar and badges are saved for this account on this device.</Hint>
      {editing && <Editor close={() => edit(false)} />}
      {detail && (
        <Sheet title={badges[detail][0]} close={() => select(undefined)}>
          <Motion style={s.center}>
            <Patch id={detail} size={152} />
          </Motion>
          <T bold center color={c.green}>
            {earned.includes(detail) ? "Badge earned" : "How to earn this badge"}
          </T>
          <T center size={18}>
            {badges[detail][1]}
          </T>
        </Sheet>
      )}
    </>
  );
}
