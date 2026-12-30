import { GameCover } from "./game-cover";
import { useRiverArt } from "./use-river-art";
import { Trail, feedback } from "../explorer/motion";
import { useContext, useEffect, useState } from "react";
import { ImageBackground, ScrollView, View } from "react-native";
import { CircleHelp, Droplet, Sprout } from "lucide-react-native";
import { api } from "../api";
import { Btn, T, c, s, Title, Hint, Loading } from "../ui";
import { activities, campaign, finishProject, newVoyage, animals, type Sync } from "./campaign";
import { useCampaign } from "./use-campaign";
import { River } from "./river";
import { Challenge, Sprite } from "./challenges";
import { tips } from "./tips";
import { GameDisplay, GameBar, Live, Sheet, Tool, ghats, useActive, useBack, useSound } from "./shared";

const sync: Sync = (save) => api("ganga", save);
const launch = { x: 421, y: 1156 };
const help = [
  "Tap the water to move. Sail over floating litter to collect it. Visitors may drop more.",
  "Start at Sunrise Ghat or use Set course to sail to any numbered stop. Choose Start tasks when you arrive.",
  "Finish three tasks at a stop and choose a project. Aim for four water and four habitat projects to bring wildlife back and reach 100% river health.",
];
export function Ganga({ exit }: { exit: () => void }) {
  const { fullscreen } = useContext(GameDisplay);
  const { progress, update, status, retry, changeLitter } = useCampaign(sync);
  const [stage, enter] = useState<number | null>(null);
  const [boat, anchor] = useState(launch);
  const [guide, explain] = useState(false),
    [confirm, ask] = useState(false),
    [leaving, leave] = useState(false);
  const [last, note] = useState("");
  const [muted, mute] = useState(false),
    active = useActive();
  const { play, failed } = useSound("river", muted, active);
  const paused = guide || leaving || confirm || !active;
  useEffect(() => {
    if (status === "conflict") {
      enter(null);
      note("");
      explain(false);
      ask(false);
    }
  }, [status]);
  function back() {
    if (stage !== null) {
      enter(null);
      play("switch");
    } else if (progress && (status === "saving" || status === "error")) leave(true);
    else exit();
  }
  useBack(back);
  const art = useRiverArt();
  if (!progress || !art.ready)
    return (
      <>
        <Tool title="All games" onPress={exit} />
        {art.failed || (!progress && status === "error") ? (
          <Loading
            error="Couldn’t load the river."
            retry={() => {
              if (!progress && status === "error") retry();
              if (art.failed) art.retry();
            }}
          />
        ) : (
          <GameCover river />
        )}
      </>
    );
  const game = campaign(progress);
  const { water, habitat, wildlife, finished, health, completed } = game;
  const site = stage === null ? null : game.stops[stage];
  const task = site?.current;
  const sailing = !site || site.done;
  const goal =
    finished && wildlife < 3
      ? "Try a different mix of projects next time."
      : wildlife === 0
        ? "Complete a project to bring back fish."
        : wildlife === 1
          ? "Restore 2 habitats to bring back turtles."
          : wildlife === 2
            ? "Dolphins need 4 habitat and 3 water projects."
            : "All three animals are back!";
  const summary = (
    <View style={{ marginTop: 6, borderTopWidth: 1, borderColor: c.line, paddingTop: 10, gap: 6 }}>
      <T bold>
        Water {Math.min(water, 4)}/4 · Habitat {Math.min(habitat, 4)}/4
      </T>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        {animals.map((name, i) => (
          <View
            key={name}
            accessible
            accessibilityLabel={name + (i < wildlife ? " returned" : " locked")}
            style={{ opacity: i < wildlife ? 1 : 0.3 }}
          >
            <Sprite index={i + 6} />
          </View>
        ))}
        <View style={{ flexGrow: 1, flexBasis: 132 }}>
          <Hint>{goal}</Hint>
        </View>
      </View>
    </View>
  );
  const helpButton = (sailing || task) && (
    <Tool
      title={task ? "Hint" : "How to play"}
      dark={fullscreen}
      compact={fullscreen}
      icon={CircleHelp}
      onPress={() => explain(true)}
    />
  );
  const victory = health === 100 ? "River Guardian!" : "Eight stops restored!";
  return (
    <>
      <GameBar
        back={back}
        backLabel={site ? "Boat" : "All games"}
        muted={muted}
        failed={failed}
        toggle={() => {
          const next = !muted && !failed;
          mute(next);
          if (!next) play("bell", true);
        }}
      >
        {fullscreen && helpButton}
        {status === "error" ? (
          <Tool title="Not saved · Retry" dark onPress={retry} />
        ) : (
          <View accessibilityLiveRegion="polite">
            <T bold size={14} color={c.cream}>
              {status === "saving" ? "Saving…" : "Saved"}
            </T>
          </View>
        )}
      </GameBar>
      {site && !site.done && <Trail fraction={site.fraction} label={site.name + " tasks"} />}
      <ScrollView
        key={String(stage) + "-" + task?.step}
        contentContainerStyle={
          fullscreen
            ? { flexGrow: 1, padding: sailing ? 0 : 10, gap: 6, paddingBottom: 8 }
            : { padding: 14, gap: 10, paddingBottom: 36 }
        }
      >
        {status === "conflict" && <Live>Another device saved first. We opened that save for you.</Live>}
        {(!fullscreen || (!sailing && !task)) && (
          <View style={[s.row, { flexWrap: "wrap" }]}>
            <View style={{ flexGrow: 1, flexBasis: 160 }}>
              <Title>{site ? site.name : "Save the Ganga"}</Title>
            </View>
            {helpButton}
          </View>
        )}
        {sailing ? (
          <>
            <View
              style={[
                s.row,
                { justifyContent: "space-between", flexWrap: "wrap" },
                fullscreen && { paddingHorizontal: 10, paddingTop: 6 },
              ]}
            >
              <T bold size={15}>
                {fullscreen ? (finished ? victory : `Stops ${completed}/8`) : `Stops restored ${completed}/8`}
              </T>
              <T bold size={15}>
                River health {health}%
              </T>
            </View>
            <View style={[s.row, { gap: 4 }]}>
              {game.stops.map((m, i) => (
                <View key={i} style={s.grow}>
                  <Trail fraction={m.fraction} color={m.done ? c.green : "#e5a520"} />
                </View>
              ))}
            </View>
            {last && <Live>{last}</Live>}
            <River
              key={finished ? "complete" : "playing"}
              restart={() => ask(true)}
              start={boat}
              game={game}
              progress={progress}
              paused={paused}
              play={play}
              enter={(i, p) => {
                play("paddle");
                anchor(p);
                enter(i);
                note("");
              }}
              changeLitter={changeLitter}
            />
            {finished && !fullscreen && (
              <>
                <Title>{victory}</Title>
                <Live>
                  {"All 24 tasks complete. You brought back " +
                    wildlife +
                    " of 3 animals." +
                    (health < 100 ? " Try four projects of each kind for 100% health." : "")}
                </Live>
                <Btn title="Play again" onPress={() => ask(true)} />
              </>
            )}
          </>
        ) : task ? (
          <>
            <T bold size={18}>
              {activities[task.type]} · {task.step + 1}/3
            </T>
            <Challenge
              stage={stage!}
              task={task}
              water={water}
              collected={progress.collected}
              play={play}
              paused={paused}
              advance={(ids) => {
                const next = { ...progress, collected: [...new Set([...progress.collected, ...ids])] };
                if (campaign(next).stops[stage!].current?.step !== task.step) {
                  feedback("step");
                  play("bell");
                }
                update(next);
              }}
            />
            {!fullscreen && (
              <Hint>
                Next · {task.step < 2 ? activities[site.tasks[task.step + 1]] : "Choose a river project"}
              </Hint>
            )}
          </>
        ) : (
          <>
            <ImageBackground
              source={ghats}
              imageStyle={{ borderRadius: 14 }}
              style={[
                { justifyContent: "flex-end", padding: 10 },
                fullscreen ? { flexGrow: 1, minHeight: 85 } : { height: 160 },
              ]}
            >
              <View style={s.row}>
                {animals.slice(0, wildlife).map((a, i) => (
                  <Sprite key={a} index={i + 6} size={65} />
                ))}
              </View>
            </ImageBackground>
            <Live>{"3 tasks complete. Choose a project for " + site.name + "."}</Live>
            <Hint>Aim for 4 water and 4 habitat projects to reach 100%.</Hint>
            {(["water", "habitat"] as const).map((project) => (
              <View key={project} style={{ gap: 5 }}>
                <Btn
                  title={site[project]}
                  icon={project === "water" ? Droplet : Sprout}
                  tone={project === "water" ? "green" : "gold"}
                  onPress={() => {
                    update(finishProject(progress, stage!, project));
                    note(site.name + " · " + site[project]);
                    enter(null);
                    play("bell");
                  }}
                />
                <Hint>
                  {project === "water"
                    ? "Water · " + (water >= 4 ? "Goal met · No bonus" : "+2 seconds in timed cleanups")
                    : "Habitat · " + (habitat >= 4 ? "Goal met · No bonus" : "Shelter for wildlife")}
                </Hint>
              </View>
            ))}
          </>
        )}
        {!fullscreen && summary}
      </ScrollView>
      {guide && (
        <Sheet title={task ? activities[task.type] : "How to play"} close={() => explain(false)}>
          {(task ? tips[task.type] : help).map((text) => (
            <T key={text}>{text}</T>
          ))}
          {task && ["clean", "rush", "rescue"].includes(task.type) && (
            <>
              {task.type !== "rescue" && (
                <View style={s.row}>
                  <Sprite index={0} />
                  <T bold>Gloves for loose litter</T>
                </View>
              )}
              <View style={s.row}>
                <Sprite index={5} />
                <T bold>Cutters for green nets</T>
              </View>
            </>
          )}
          <Hint>
            Wait for Saved before leaving. Unfinished puzzles and timed rounds restart when you return.
          </Hint>
          <Btn title="Back to the river" onPress={() => explain(false)} />
          {fullscreen && summary}
        </Sheet>
      )}
      {confirm && (
        <Sheet title="Replace your save?" close={() => ask(false)}>
          <T>Starting again clears all eight projects and your collected litter.</T>
          <Btn title="Keep save" onPress={() => ask(false)} />
          <Btn
            tone="white"
            title="Replace save"
            onPress={() => {
              ask(false);
              note("");
              anchor(launch);
              update(newVoyage());
            }}
          />
        </Sheet>
      )}
      {leaving && (
        <Sheet title={status === "saved" ? "Campaign saved" : "Save in progress"} close={() => leave(false)}>
          {status === "error" && <Btn title="Not saved · Retry" onPress={retry} />}
          {status !== "saved" && <T>Leaving now could lose your latest changes.</T>}
          <Btn title="Stay on the river" onPress={() => leave(false)} />
          <Btn tone="white" title="Leave game" onPress={exit} />
        </Sheet>
      )}
    </>
  );
}
