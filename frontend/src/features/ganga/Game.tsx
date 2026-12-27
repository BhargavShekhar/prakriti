import { useLayoutEffect, useState } from "react";
import { activities, animals, campaign, finishProject, missions, newVoyage, type Project, type Sync } from "./campaign";
import { Guide } from "./Guide";
import { Challenge } from "./Challenges";
import { River } from "./River";
import { Sprite } from "./Sprite";
import { Water } from "./Water";
import { useCampaign } from "./use-campaign";
import { useRiverSound } from "./sound";
import "./game.css";

const icons = {
  river: "M2 6q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 18q2.5-3 5 0t5 0 5 0 5 0",
  water: "M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0c0-5-4-8-7-13ZM9 15q0 2 2 3",
  habitat: "M12 22v-8Q1 14 2 5q10 0 10 9m0 3q0-15 10-15 0 10-10 10",
  check: "m4 12 5 5L20 6",
  sound: "M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19",
  mute: "M3 9H7L13 4V20L7 15H3ZM17 9L23 15M23 9L17 15",
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.3">
    <path d={icons[name]} />
  </svg>;
}

const launch = { x: 421, y: 1156 };

export function Game({ sync }: { sync: Sync }) {
  const { progress, status, update, retry, changeLitter } = useCampaign(sync);
  const { muted, failed, toggle, play } = useRiverSound();
  const [stage, setStage] = useState<number | null>(null);
  const [boat, setBoat] = useState(launch);
  const [paused, setPaused] = useState(false);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [stage]);
  const [confirm, setConfirm] = useState(false);
  const [last, setLast] = useState("");
  if (!progress) return <div className="gg gg-loading" role="status">
    {status === "error" ? <>Couldn’t load your campaign. <button onClick={retry}>Try again</button></> :
      "Opening the river…"}
  </div>;

  const game = campaign(progress);
  const { stops, health, water, habitat, completed, wildlife, finished } = game;
  const site = stage === null ? null : stops[stage];
  const onRiver = !site || site.done;
  const goal = finished && wildlife < 3 ? "Try a different mix of projects next time." :
    wildlife === 0 ? "Complete a project to bring back fish." :
    wildlife === 1 ? "Restore 2 habitats to bring back turtles." :
    wildlife === 2 ? "Dolphins need 4 habitat and 3 water projects." : "All three animals are back!";
  const soundLabel = failed ? "Retry sound" : muted ? "Turn sound on" : "Mute sound";

  const advance = (ids: number[]) => {
    const next = { ...progress, collected: [...progress.collected, ...ids] };
    if (site && site.current?.step !== campaign(next).stops[stage!].current?.step) play("bell");
    update(next);
  };

  function choose(project: Project) {
    if (!site || !progress || stage === null) return;
    update(finishProject(progress, stage, project));
    setLast(site.name + " · " + site[project]);
    setStage(null);
    play("bell");
  }

  return <div className="gg" data-mission={stage} data-playing={!onRiver}>
    <div className="gg-header">
      {onRiver ? <h1><Icon name="river" />Save the Ganga</h1> :
        <button className="gg-back" onClick={() => { setStage(null); play("switch"); }}>← Boat</button>}
      {!onRiver && <strong className="gg-site-name">{site.name}</strong>}
      <span className="gg-save" role="status">
        {status === "saved" && <><Icon name="check" /> Saved</>}
        {status === "saving" && "Saving…"}
        {status === "error" && <button onClick={retry}>Not saved · Retry</button>}
      </span>
      <button className="gg-sound" onClick={toggle} title={soundLabel} aria-label={soundLabel}>
        <Icon name={muted || failed ? "mute" : "sound"} />
      </button>
    </div>
    {failed && <p role="alert">Sound unavailable. Tap the speaker to retry.</p>}
    {status === "conflict" && <p role="alert">Another device saved first. We opened that save for you.</p>}
    {onRiver && <div className="gg-bar">
      <div className="gg-steps">
        <strong>Stops restored <b>{completed}/{missions.length}</b></strong>
        <div aria-hidden>{stops.map((s, i) =>
          <i key={s.name} className={s.done ? "done" : i === stage || s.fraction > 0 ? "current" : ""} />)}</div>
      </div>
      <div className="gg-health">
        <strong>River health <b>{health}%</b></strong>
        <div><i style={{ width: health + "%" }} /></div>
      </div>
    </div>}

    {stage === null || !site || site.done ? <>
      <div className="gg-tutorial">
        <p>{finished ? "Watch for wildlife and keep the river clean as visitors pass." :
          completed === 0 ? "Tap the river to steer, or start at a numbered stop." :
          "Sail over litter to collect it. Choose a stop for tasks."}</p>
        <Guide onPause={setPaused} />
      </div>
      <River start={boat} progress={progress} game={game} paused={paused} play={play}
        changeLitter={changeLitter}
        enter={(index, point) => {
          play("paddle");
          setStage(index);
          setBoat(point);
          setLast("");
        }} />
      {last && status !== "conflict" && <p role="status" className="gg-last">{last}</p>}
      {finished && <div className="gg-task gg-victory">
        <div role="status">
          <h2>{health === 100 ? "River Guardian!" : "Eight stops restored!"}</h2>
          <p>All 24 tasks complete. You brought back {wildlife} of 3 animals.
            {health < 100 && " Try four projects of each kind for 100% health."}</p>
        </div>
        {confirm ? <div className="gg-tools">
          <button onClick={() => setConfirm(false)}>Keep save</button>
          <button className="gg-primary" onClick={() => {
            setConfirm(false); setLast(""); setBoat(launch); setStage(null);
            update(newVoyage());
          }}>Replace save</button>
        </div> : <button className="gg-primary" onClick={() => setConfirm(true)}>Play again</button>}
      </div>}
    </> : <>
      {site.current ? <>
        <Challenge key={stage + "-" + site.current.step} stage={stage} task={site.current} collected={progress.collected}
          water={water} play={play} advance={advance} paused={paused} onPause={setPaused} />
        <p className="gg-next">{site.current.step < 2 ? "Next · " + activities[site.tasks[site.current.step + 1]] :
          "Next · Choose a river project"}</p>
      </> : <>
        <div className="gg-scene gg-clear" aria-label="Ganga at the Varanasi ghats">
          <Water />
          {Array.from({ length: wildlife }, (_, i) =>
            <div className={"gg-animal gg-a" + i} key={i} role="img" aria-label={animals[i]}>
              <Sprite index={6 + i} />
            </div>)}
          <div className="gg-count"><Icon name="check" />3 tasks complete</div>
        </div>
        <div className="gg-decision">
          <h2 role="status">Choose a project for {site.name}</h2>
          <p>Aim for 4 water and 4 habitat projects to reach 100%.</p>
          <div>
            {(["water", "habitat"] as const).map(project =>
              <button key={project} onClick={() => choose(project)}>
                <Icon name={project} />
                <span>{site[project]}<small>{project === "water" ?
                  "Water · " + (water >= 4 ? "Goal met · No bonus" : "+2 seconds in timed cleanups") :
                  "Habitat · " + (habitat >= 4 ? "Goal met · No bonus" : "Shelter for wildlife")}</small></span>
              </button>)}
          </div>
        </div>
      </>}
    </>}

    <div className="gg-log">
      <div><Icon name="water" />Water {Math.min(water, 4)}/4</div>
      <div><Icon name="habitat" />Habitat {Math.min(habitat, 4)}/4</div>
      <div className="gg-wildlife">
        <div>{animals.map((name, i) =>
          <span key={name} title={name} className={i < wildlife ? "" : "gg-locked"}><Sprite index={6 + i} /></span>)}</div>
        {goal}
      </div>
    </div>
  </div>;
}
