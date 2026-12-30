import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  RiArrowRightLine,
  RiForbidLine,
  RiChat3Line,
  RiBookOpenLine,
  RiCheckLine,
  RiFireLine,
  RiFootprintLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
  RiPauseLine,
  RiRestartLine,
  RiCloseLine,
  RiQuillPenLine,
  RiLeafLine,
  RiBearSmileLine,
  RiLandscapeLine,
  RiHeartFill,
  RiQuestionLine,
} from "@remixicon/react";
import { GameLoading } from "../GameLoading";
import { loadFieldArt } from "../../components/fieldbook";
import {
  lanternCast,
  compassGoal,
  mapStops,
  objective,
  friends,
  panels,
  lanternReady,
  finale,
  relationship,
  guideLine,
  canVisit,
  canReplay,
  stopNames,
  boardStop,
  ridgeStop,
  fireStop,
  riverLine,
  regions,
  trees,
  trails,
  stream,
  bridges,
  type FieldBook,
  story,
  campStory,
  discoveries,
  destinations,
  guides,
  kinds,
  kindsSeen,
} from "./outing";
import { FieldArt } from "../../components/field-art";
import { useMapData } from "../map/hooks/use-map-data";
import { useObservations } from "../observe/hooks/use-observations";
import { startTrip, type Trip, type Visit } from "./trip";
import "./field.css";
import { useGameFullscreen } from "../use-game-fullscreen";

type Props = { game: Trip; state: Visit };
function Sketch({ index }: { index: number }) {
  return <FieldArt index={index} label={destinations[index].name} />;
}

function Speaker({ asha = false }: { asha?: boolean }) {
  return (
    <svg className="speaker" viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="39" fill={asha ? "#f4c779" : "#bee1cb"} />
      <path d="M14 54Q2 14 33 10Q67 3 68 42Q77 63 59 68H22Z" fill="#362634" />
      <path d="M13 69Q40 39 67 69Q42 90 13 69" fill={asha ? "#ec8823" : "#308d87"} />
      <ellipse cx="40" cy="40" rx="23" ry="25" fill="#dc8954" />
      {asha ? (
        <path d="M11 34Q14 4 38 6Q67 4 68 33Q30 27 11 36" fill="#c74131" stroke="#7c322b" strokeWidth="2" />
      ) : (
        <path d="M15 46Q8 12 40 13Q66 10 65 44Q55 43 49 24Q34 38 15 39" fill="#352430" />
      )}
      <g fill="#372434">
        <ellipse cx="31" cy="43" rx="2.6" ry="4.5" />
        <ellipse cx="49" cy="43" rx="2.6" ry="4.5" />
      </g>
      <path d="M35 53Q40 59 46 53" fill="none" stroke="#8c3928" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
function GuideTalk({ game, state: { book, active, response } }: Props) {
  const i = active - discoveries.length;
  const g = guides[i];
  const mission = objective(book)?.stop === active;
  const repair = book.stage === "repair" && mission;
  const trust = book.stage === "trust" && mission;
  const apology =
    !mission &&
    book.replies[g.name] === "blunt" &&
    !["plant", "bird", "first", "second"].includes(book.stage);
  const options = repair
    ? ["Thank you, Tara!", "Just fix it."]
    : trust || apology
      ? ["I’m sorry. Friends?", "I did fine on my own."]
      : g.choices;
  const replies = repair
    ? [
        "There! The forest panel is ready. Befriend Biren to make the sky.",
        "It’s fixed. You’ll need Biren’s help next. Try asking nicely.",
      ]
    : trust
      ? [
          "Friends. Your monal can scout for tracks. Meet Ira at the middle bridge.",
          "Take the sky panel. Ira keeps a board west of the middle bridge.",
        ]
      : apology
        ? ["Friends. Thanks for coming back, Asha.", "All right. I’ll get back to work."]
        : g.replies;
  return (
    <section className="nature-talk" aria-label="Trail conversation" aria-live="polite">
      <div className="nature-line">
        <figure>
          <svg viewBox={`0 ${i * 176} 124 176`} aria-hidden="true">
            <image href="/guides.png" width="496" height="528" />
          </svg>
        </figure>
        <div>
          <small>
            {g.role} · {relationship(book, i)}
          </small>
          <h2>{g.name}</h2>
          <p>{response || guideLine(book, i)}</p>
          {!mission && !response && !apology && <p className="nature-quote">{objective(book)?.clue}</p>}
        </div>
      </div>
      <div className="nature-options">
        {!response && (mission || apology) ? (
          options.map((text, j) => (
            <button key={text} onClick={() => game.choose(j === 0 ? "kind" : "blunt", replies[j])}>
              {text}
            </button>
          ))
        ) : (
          <button className="go" onClick={game.walk}>
            Back to the trail <RiFootprintLine />
          </button>
        )}
      </div>
    </section>
  );
}
function ResearchBoard({ game, state: { book, response } }: Props) {
  const { data, isLoading, isError } = useMapData(undefined, undefined);
  const notes = useObservations();
  const [tab, select] = useState<"case" | "community" | "journal">("case");
  const cells = data?.observations ?? [];
  const [week] = useState(() => Math.floor((Date.now() - 4 * 86400000) / 604800000));
  const task = [
    ["BIRD", "Observe a bird from a distance."],
    ["PLANT", "Find a leaf with an unusual edge."],
    ["ANIMAL", "Watch an animal feeding."],
  ][week % 3];
  const posted = notes.data?.some(
    (n) =>
      n.category === task[0] && Math.floor((Date.parse(n.createdAt) - 4 * 86400000) / 604800000) === week,
  );
  const mission = book.stage === "board",
    report = book.stage === "report";
  const line = mission
    ? "I’m Professor Ira. I keep the valley records. One ‘flame’ had a ringed tail. Which sketch matches?"
    : report
      ? "Mira’s lens caught the horns from the carving! Shall we pin your goral photo here?"
      : book.stage === "free"
        ? "Asha’s archive · The goral still visits the valley."
        : "A ringed tail and a white tip. Could the two ‘flames’ be animals?";
  return (
    <section className="outpost-sheet">
      <small>Professor Ira · Whisperveil Research Outpost</small>
      <h2>Explorer’s board</h2>
      <div className="board-tabs">
        {(["case", "community", "journal"] as const).map((t, i) => (
          <button
            key={t}
            aria-pressed={t === tab}
            onClick={() => {
              select(t);
              game.rustle();
            }}
          >
            {["Ira’s notes", "Community", "My photos"][i]}
          </button>
        ))}
      </div>
      {tab === "case" ? (
        <>
          <p aria-live="polite">{response || line}</p>
          <div className="pinned-notes">
            {(report || book.stage === "free") && book.photo && (
              <img className="field-photo" src={book.photo} alt="Asha’s goral photograph" />
            )}
            {mission ? (
              [9, 8].map((i) => (
                <button key={i} aria-label={discoveries[i].name} onClick={() => game.investigate(i === 8)}>
                  <Sketch index={i} />
                  {discoveries[i].name}
                </button>
              ))
            ) : report ? (
              <button className="go" onClick={() => game.investigate(true)}>
                Pin the goral photo
              </button>
            ) : (
              <>
                {book.stage === "free" && !book.photo && <Sketch index={2} />}
                <button className="go" onClick={game.walk}>
                  Back to the trail
                </button>
              </>
            )}
          </div>
        </>
      ) : tab === "community" ? (
        <>
          <p>Recent mapped observations from Prakriti explorers</p>
          {cells.length ? (
            <div className="board-counts">
              {(["PLANT", "BIRD", "ANIMAL", "FUNGI", "OTHER"] as const).map((k, i) => (
                <span key={k}>
                  <b>{cells.reduce((sum, c) => sum + (c.byCategory[k] ?? 0), 0)}</b>
                  {["Plants", "Birds", "Animals", "Fungi", "Other"][i]}
                </span>
              ))}
            </div>
          ) : (
            <p>
              {isLoading
                ? "Checking the map…"
                : isError
                  ? "Map unavailable. Ira’s notes still work offline."
                  : "No mapped observations yet."}
            </p>
          )}
          <p className="nature-quote">
            This week ·{" "}
            {posted ? "✓ Your observation is in the journal!" : task[1] + " Add a photo in Observe."}
          </p>
        </>
      ) : (
        <div className="board-photos">
          {notes.data?.length ? (
            notes.data.slice(0, 8).map((n) => (
              <figure key={n.id}>
                <img loading="lazy" src={n.imageUrl} alt={n.nameGuess || "My observation"} />
                <figcaption>
                  {n.nameGuess || n.category} · {new Date(n.createdAt).toLocaleDateString()}
                </figcaption>
              </figure>
            ))
          ) : (
            <p>
              {notes.isLoading
                ? "Opening journal…"
                : notes.isError
                  ? "Your journal is unavailable."
                  : "Add a discovery in Observe to see it here."}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
function Lookout({ game, state: { response, book } }: Props) {
  return (
    <section className="nature-talk">
      <div className="nature-line">
        <figure>
          <Sketch index={2} />
        </figure>
        <div>
          <small>Ira’s journal · 30 years ago</small>
          <h2>The forgotten lookout</h2>
          <p>{response || "Two little horns carved in stone. Does this animal still live in Whisperveil?"}</p>
        </div>
      </div>
      {book.stage === "ridge" ? (
        <button className="go" onClick={() => game.investigate(true)}>
          Take a rubbing
        </button>
      ) : (
        <button onClick={game.walk}>Keep exploring</button>
      )}
    </section>
  );
}
function Opening({ game }: Props) {
  const [beat, show] = useState(0);
  useEffect(() => {
    const timers = [3100, 6400].map((delay, i) => setTimeout(() => show(i + 1), delay));
    return () => timers.forEach(clearTimeout);
  }, []);
  return (
    <section className="nature-talk" aria-live="polite">
      <div className="nature-line">
        <Speaker />
        <div>
          <small>Meera · Trail buddy</small>
          <h2>{story[beat].title}</h2>
          <p>{story[beat].text}</p>
        </div>
      </div>
      <button className="go" onClick={game.walk}>
        Start exploring
      </button>
    </section>
  );
}
function StartScreen({ game, state: { book }, fullscreen }: Props & { fullscreen: React.ReactNode }) {
  const next = objective(book);
  return (
    <section className="walk-start" aria-labelledby="walk-start-title">
      <div className="start-landscape">
        <div className="start-tools">
          {book.started && <RestartButton game={game} />}
          <SoundButton game={game} muted={book.muted} />
          {fullscreen}
        </div>
      </div>
      <div className="start-page">
        <div className="start-instructions" tabIndex={0}>
          <small>
            <RiLandscapeLine aria-hidden />
            Whisperveil Valley
          </small>
          <h2 id="walk-start-title">The Last Lantern</h2>
          <p>Help Asha mend the village lantern and solve the mystery of two wandering flames.</p>
          <ul>
            <li>
              <RiFootprintLine aria-hidden />
              <span>Tap the ground to walk.</span>
              <div>
                <b>Explore the valley</b>Tap the ground to walk, or use WASD or the arrow keys.
              </div>
            </li>
            <li>
              <RiChat3Line aria-hidden />
              <span>Get close and press E or tap the pin.</span>
              <div>
                <b>Talk to the guides</b>Stand close to a guide. Tap their pin or press E. Your replies change
                the trail.
              </div>
            </li>
            <li>
              <RiQuestionLine aria-hidden />
              <span>Find plants and wildlife. Light the lantern at camp.</span>
              <div>
                <b>Use the compass</b>The arrow points to your task. Open the field guide with J to check the
                map.
              </div>
            </li>
          </ul>
        </div>
        <div className="start-footer">
          {book.started && (
            <p>
              {next ? (
                <>
                  Next up · <strong>{next.title}</strong>
                </>
              ) : (
                <strong>Story complete</strong>
              )}{" "}
              <span>
                · {book.seen.length}/{discoveries.length} sightings
              </span>
            </p>
          )}
          <div>
            <button className="go" onClick={game.begin}>
              {book.started ? "Continue" : "Let’s explore"}
              <RiArrowRightLine aria-hidden />
            </button>
            <button onClick={() => game.panel("story")}>
              <RiBookOpenLine aria-hidden />
              Read story
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function SoundButton({ game, muted }: { game: Trip; muted: boolean }) {
  return (
    <button aria-label={muted ? "Enable sound" : "Mute"} onClick={game.toggle}>
      {muted ? <RiVolumeMuteLine /> : <RiVolumeUpLine />}
    </button>
  );
}

function Prologue({ game }: { game: Trip }) {
  const [page, turn] = useState(0);
  const chapter = story[page];
  return (
    <section className="nature-talk" aria-live="polite">
      <div>
        <small>
          Whisperveil Valley · {page + 1} / {story.length}
        </small>
        <h2>{chapter.title}</h2>
        <p>{chapter.text}</p>
      </div>
      <div className="nature-options">
        {page > 0 && <button onClick={() => turn(page - 1)}>Previous</button>}
        {page === story.length - 1 ? (
          <button className="go" onClick={game.walk}>
            Let’s explore <RiFootprintLine />
          </button>
        ) : (
          <button className="go" onClick={() => turn(page + 1)}>
            Next <RiArrowRightLine />
          </button>
        )}
      </div>
    </section>
  );
}

// The lantern is made out of the player's field sketches. The dialogue
// stays independently scrollable on short displays.
function ShadowPlay({ book }: { book: FieldBook }) {
  const { plant, bird } = lanternCast(book);
  return (
    <div className="shadow-stage" aria-hidden="true">
      <div className="shadow-play">
        <svg viewBox="0 0 380 140" preserveAspectRatio="none">
          <circle cx="199" cy="59" r="34" fill="#fff9c0" />
          <path fill="#eeab4f" d="M0 72L40 31L70 64L125 18L192 90L269 34L298 58L342 14L380 48V140H0Z" />
          <path fill="#bd5b32" d="M0 54L55 74L82 63L144 92L246 62L319 93L380 58V140H0Z" />
          <path fill="#6f3026" d="M0 83Q81 113 159 102T380 95V140H0Z" />
          <path fill="#f9b83d" d="M176 104Q90 126 190 140H288Q138 116 194 102Z" />
        </svg>
        <FieldArt index={plant} />
        <FieldArt index={bird} />
        <FieldArt index={8} />
        <FieldArt index={9} />
      </div>
    </div>
  );
}

function DialogueWindow(props: Props) {
  const {
    game,
    state: { view },
  } = props;
  // Listen in capture so a reply that switches scenes can't also dismiss the next one.
  useEffect(() => {
    function outside(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("[data-conversation], .skip-talk, button, a, input, [role=button]")) return;
      game.skip();
    }
    document.addEventListener("click", outside, true);
    return () => document.removeEventListener("click", outside, true);
  }, [game]);
  return (
    <div
      className="conversation-layer"
      role="dialog"
      aria-label={view === "story" ? "Valley story" : "Conversation"}
    >
      {view === "lantern" && <ShadowPlay book={props.state.book} />}
      <button className="skip-talk" onClick={game.skip}>
        Skip <RiCloseLine />
      </button>
      <div data-conversation key={view}>
        {view === "board" ? (
          <ResearchBoard {...props} />
        ) : view === "intro" ? (
          <Opening {...props} />
        ) : view === "ridge" ? (
          <Lookout {...props} />
        ) : view === "story" ? (
          <Prologue game={game} />
        ) : view === "lantern" ? (
          <section className="nature-talk" aria-live="polite">
            <div className="nature-line">
              <Lantern />
              <div>
                <small>Festival night · Eastern trail unlocked</small>
                <h2>The lantern walk</h2>
                <p>{finale(props.state.book)}</p>
                {props.state.book.stage === "ridge" && (
                  <p className="nature-quote">
                    Ira · “There’s a carving beyond Cedar Vale. Take Mira’s camera!”
                  </p>
                )}
              </div>
            </div>
            <div className="nature-options">
              <button className="go" onClick={game.walk}>
                Keep exploring
              </button>
              <button onClick={() => game.panel("share")}>Share a favourite</button>
            </div>
          </section>
        ) : view === "chat" ? (
          <GuideTalk {...props} />
        ) : (
          <Conversation {...props} />
        )}
      </div>
    </div>
  );
}

function Pattern({ cedar, step }: { cedar: boolean; step: number }) {
  const ink = ["#6f4931", "#257f61", "#82ad57"];
  return (
    <svg viewBox="0 0 100 100" aria-label="Tara’s pattern">
      {(cedar
        ? [
            "M47 94L50 8L53 94Z",
            "M12 85L49 62L87 85M19 64L49 44L81 64M30 38L49 18L70 38",
            "M12 85L9 91M23 79L20 86M36 71L33 79M87 85L89 91M81 64L82 74M70 38L72 47",
          ]
        : [
            "M51 94Q43 76 50 39M47 80Q34 57 21 61Q28 78 47 80Z",
            "M50 35C11 -5 8 41 27 42C7 66 46 71 50 43C69 79 91 45 72 38C92 9 57 6 50 35Z",
            "M40 38A10 10 0 1 0 60 38A10 10 0 1 0 40 38Z",
          ]
      ).map((d, i) => (
        <path
          key={i}
          d={d}
          fill={i < step && !cedar ? ["#90bf59", "#70b9ef", "#ffc034"][i] : "none"}
          stroke={i < step ? ink[i] : "#aa966a"}
          strokeWidth="3"
          strokeDasharray={i < step ? undefined : "4 4"}
        />
      ))}
    </svg>
  );
}
function Conversation({ game, state }: Props) {
  const { active, view, correct, book, ready } = state;
  const item = discoveries[active];
  const [readyToObserve, settle] = useState(false);
  const [waiting, wait] = useState(false);
  const [sketch, trace] = useState(0);
  const bird = view === "question" && item?.kind === "Bird";
  const plant = view === "question" && book.stage === "plant";
  const photo = view === "question" && book.stage === "photo";
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => settle(true), book.replies.Biren === "blunt" ? 3400 : 1500);
    return () => clearTimeout(timer);
  }, [waiting, book.replies.Biren]);
  const answered = view === "answer",
    sharing = view === "share",
    ending = view === "goodnight";
  const fav = book.favorite;
  const next = objective(book);
  const title = sharing ? "Around the fire" : ending ? "Our field page" : item.name;
  const line =
    bird && !readyToObserve
      ? waiting
        ? "Stay still… it’s coming back."
        : book.replies.Biren === "blunt"
          ? "Give the bird space. Wait for it to settle."
          : "Let’s call softly and wait for the bird."
      : plant && sketch < 3
        ? "Trace three details for Tara’s paper pattern."
        : photo && !readyToObserve
          ? "Mira’s camera is ready. Frame the goral from the trail."
          : sharing
            ? book.stage === "camp"
              ? "The three panels fit! Let’s light our lantern."
              : ready
                ? "Which discovery would you tell the rest of the class about?"
                : "The fire’s warm! We can stay here a while. Check your guide for what’s left to spot."
            : ending && fav !== null
              ? "I’ll share the " +
                discoveries[fav].name.toLowerCase() +
                " with our class. " +
                discoveries[fav].response
              : answered
                ? (correct ? "" : "Let’s look again. ") + item.fact
                : state.response || item.ask;
  return (
    <section className="nature-talk" aria-live="polite" aria-label="Field conversation" key={view}>
      <div className="nature-line">
        <figure>
          {sharing ? (
            <Speaker />
          ) : plant && sketch < 3 ? (
            <Pattern cedar={active === 11} step={sketch} />
          ) : active === 2 && book.photo && !ending ? (
            <img className="field-photo" src={book.photo} alt="Himalayan goral" />
          ) : (
            <Sketch index={ending && fav !== null ? fav : active} />
          )}
          <figcaption>
            {sharing ? <b>Meera</b> : null}
            {sharing || ending ? "Evening at camp" : item.kind}
          </figcaption>
        </figure>
        <div>
          <h2>{title}</h2>
          <p>
            {sharing ? (
              line
            ) : (
              <>
                <b>{ending ? "Asha" : "Meera"}</b> “{line}”
              </>
            )}
          </p>
          {sharing && book.stage === "camp" && <p className="nature-quote">{campStory(book.seen)}</p>}
          {sharing && next && !lanternReady(book) && <p className="nature-quote">{next.clue}</p>}
          {answered && next && (
            <p className="nature-quote">
              <b>Next · </b>
              {next.title}
            </p>
          )}
          {answered && book.companion === active && (
            <p className="friend-note">
              {book.stage === "board"
                ? "Sky panel ready! The monal will help track the second tail."
                : "Your friend will fly with you."}
            </p>
          )}
        </div>
      </div>
      <div className="nature-options">
        {bird && !readyToObserve ? (
          <button
            disabled={waiting}
            className="go"
            onClick={() => {
              if (book.replies.Biren !== "blunt") game.replay();
              wait(true);
            }}
          >
            {waiting ? "Watching…" : book.replies.Biren === "blunt" ? "Wait quietly" : "Whistle softly"}
          </button>
        ) : plant && sketch < 3 ? (
          <button
            className="go"
            onClick={() => {
              trace(sketch + 1);
              game.rustle();
            }}
          >
            Draw{" "}
            {active === 10
              ? ["the stem", "the petals", "the centre"][sketch]
              : ["the trunk", "the branches", "the needles"][sketch]}{" "}
            · {sketch + 1}/3
          </button>
        ) : photo && !readyToObserve ? (
          <button
            className="go"
            onClick={() => {
              game.photograph();
              settle(true);
            }}
          >
            Take photo
          </button>
        ) : (
          view === "question" && (
            <>
              {item.replies.map((text, i) => (
                <button key={text} onClick={() => game.answer(i)}>
                  {text}
                </button>
              ))}
              {item.kind !== "Plant" && !book.muted && (
                <button onClick={game.replay} aria-label="Hear call again">
                  <RiVolumeUpLine />
                </button>
              )}
            </>
          )
        )}
        {answered && (
          <>
            <button onClick={() => game.panel("book")}>
              <RiBookOpenLine />
              Field guide
            </button>
            <button className="go" onClick={game.walk}>
              Keep exploring <RiArrowRightLine />
            </button>
          </>
        )}
        {sharing && lanternReady(book) && (
          <button className="go" onClick={game.light}>
            {book.lit ? "Replay lantern walk" : "Light the lantern"}
          </button>
        )}
        {sharing &&
          book.stage !== "camp" &&
          ready &&
          book.seen.map((i) => (
            <button key={i} onClick={() => game.share(i)}>
              {discoveries[i].name}
            </button>
          ))}
        {(sharing || ending) && (
          <>
            <button onClick={() => game.panel("book")}>Field guide</button>
            <button className="go" onClick={game.walk}>
              Back to the meadow
            </button>
          </>
        )}
      </div>
    </section>
  );
}

function Lantern() {
  return (
    <svg className="paper-lamp" viewBox="0 0 80 110" aria-hidden="true">
      <path d="M28 24C27 1 53 1 52 24M40 83V105" stroke="#9d4926" strokeWidth="4" fill="none" />
      <path d="M19 24H61Q85 53 61 82H19Q-5 53 19 24Z" fill="#f69729" stroke="#9d4926" strokeWidth="3" />
      <ellipse cx="40" cy="53" rx="23" ry="30" fill="#ffe17e" />
      <path
        d="M14 71L24 48L34 67L44 54L58 71L65 59L68 71L60 81H20Z M26 38Q37 35 41 42Q45 34 56 35L41 47Z"
        fill="#a84727"
      />
      <path d="M17 22H63M17 83H63" stroke="#7b3826" strokeWidth="8" strokeLinecap="round" />
      <path d="M40 89L34 107H46Z" fill="#d64d28" />
    </svg>
  );
}
function Journey({ game, state: { book } }: Props) {
  const goal = objective(book),
    birds = friends(book);
  return (
    <section className="journey">
      <div className="nature-line">
        <Lantern />
        <div>
          <small>{goal?.chapter ?? "Story complete"}</small>
          <h2>The Last Lantern</h2>
          <p>{goal?.clue ?? "The lantern walk is safe. Visit camp to tell the story again."}</p>
        </div>
      </div>
      <div className="paper-panels">
        {panels(book).map((done, i) => (
          <span key={i} className={done ? "finished" : ""}>
            {done ? "✓ " : ""}
            {["Forest", "Sky", "Shadows"][i]}
          </span>
        ))}
      </div>
      {goal && (
        <button className="go" onClick={game.walk}>
          Resume · {goal.title}
        </button>
      )}
      {birds.length > 0 && (
        <div className="bird-roster">
          <b>Trail companion</b>
          {book.stage === "free" && (
            <p>Birds point out missing entries. Rest your companion to hide the compass.</p>
          )}
          {birds.map((i) => (
            <button key={i} aria-pressed={book.companion === i} onClick={() => game.companion(i)}>
              <Sketch index={i} />
              {discoveries[i].name}
              {book.companion === i && <RiCheckLine />}
            </button>
          ))}
          {book.companion !== null && (
            <button onClick={() => game.companion(null)}>Let companion rest</button>
          )}
        </div>
      )}
    </section>
  );
}
function TrailMap({ book }: { book: FieldBook }) {
  return (
    <details className="trail-map">
      <summary>Trail map</summary>
      <p>Purple is Asha. The gold ring marks your task. Cross the river at a bridge.</p>
      <svg viewBox={book.lit ? "-44 -34 100 68" : "-44 -34 88 68"} aria-label="Whisperveil trails">
        <rect x={-44} y={-34} width={88} height={68} rx={3} fill="#dde6b9" />
        {book.lit && <rect x={42} y={-4} width={12} height={8} fill="#c8ce90" />}
        <path d="M-44 -16L-38 -27L-34 -24L-28 -31L-19 -20L-15 -24L-9 -16Z" fill="#acb6a1" />
        <ellipse cx={26} cy={-15} rx={17} ry={12} fill="#f2d196" />
        <ellipse cx={-24} cy={23} rx={16} ry={8} fill="#c4dabf" />
        <polyline points={riverLine} fill="none" stroke="#479ca0" strokeWidth={2.6} />
        {trails.map((t, i) => (
          <polyline
            key={i}
            points={t.join(" ")}
            stroke="#fff7dd"
            strokeWidth={1.3}
            strokeLinejoin="round"
            fill="none"
          />
        ))}
        {bridges.map((z) => (
          <rect key={z} x={stream(z) - 2.1} y={z - 0.85} width={4.2} height={1.7} fill="#a66c3a" />
        ))}
        {trees.map(([x, z, tile], i) => (
          <path key={i} d={`M${x} ${z - 1.6}l-1 2h2Z`} fill={tile === 2 ? "#c57939" : "#699666"} />
        ))}
        {regions.map(([x, z, title]) => (
          <text key={title} textAnchor="middle" fontSize={3.2} fontWeight="bold" fill="#334c37" x={x} y={z}>
            {title}
          </text>
        ))}
        {mapStops(book).map(({ x, z, name, color }, i) => (
          <g key={name} opacity={canVisit(book, i) ? 1 : 0.3}>
            {objective(book)?.stop === i && (
              <circle cx={x} cy={z} r={3.2} fill="none" stroke="#ad5300" strokeWidth={1} />
            )}
            <title>{name}</title>
            <circle cx={x} cy={z} r={3.8} fill="transparent" />
            <circle cx={x} cy={z} r={1.9} stroke="#fffdf1" strokeWidth={0.65} fill={color} />
          </g>
        ))}
        <circle
          pointerEvents="none"
          cx={book.pos[0]}
          cy={book.pos[1]}
          r={1.45}
          stroke="#fffdf1"
          strokeWidth={0.65}
          fill="#8c315b"
        />
      </svg>
    </details>
  );
}

function RestartButton({ game }: { game: Trip }) {
  return (
    <button className="restart-walk" aria-label="Restart" title="Restart" onClick={() => game.panel("reset")}>
      <RiRestartLine aria-hidden />
      <span>Restart</span>
    </button>
  );
}

function RestartOptions({ game, state: { book } }: Props) {
  const [guide, select] = useState<number>();
  const replay = guide !== undefined;
  return (
    <>
      <small>Echoes of the Mountains</small>
      <h2>Where would you like to start?</h2>
      <fieldset className="restart-options" aria-label="Starting point">
        <label>
          <input type="radio" name="restart" checked={!replay} onChange={() => select(undefined)} />
          <span>From the beginning</span>
        </label>
        {guides.map(
          (g, i) =>
            canReplay(book, i) && (
              <label key={g.name}>
                <input type="radio" name="restart" checked={guide === i} onChange={() => select(i)} />
                <span>
                  {g.name} · {["Choose a plant", "Earn his trust", "Follow the tracks"][i]}
                </span>
              </label>
            ),
        )}
      </fieldset>
      <p aria-live="polite">
        {replay
          ? "Keep your field guide and replay this conversation. Your choices and story progress from here onward will be replaced."
          : "This clears the story, friendships and in-game field guide on this browser. Your Prakriti journal stays safe."}
      </p>
      <div className="restart-actions">
        <button onClick={game.cancelReset}>Cancel</button>
        <button className="go" onClick={() => game.reset(guide)}>
          <RiRestartLine aria-hidden />
          {replay ? "Replay from " + guides[guide].name : "Restart game"}
        </button>
      </div>
    </>
  );
}

function TripPanel({ game, state }: Props) {
  const { book, view } = state;
  const close = view === "reset" ? game.cancelReset : game.walk;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="nature-panel"
      aria-label={view === "book" ? "Field guide" : view === "reset" ? "Restart story" : "Outing menu"}
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <button className="book-close" aria-label="Close" onClick={close}>
        <RiCloseLine />
      </button>
      {view === "book" ? (
        <>
          <h2>Asha’s field guide</h2>
          <p>
            {book.seen.length} of {discoveries.length} sightings
          </p>
          <p>Walk to your task and use E nearby. Free exploration unlocks after Ira’s last case.</p>
          <Journey game={game} state={state} />
          {book.photo && (
            <figure className="album-entry">
              <img className="field-photo" src={book.photo} alt="Himalayan goral on the rocks" />
              <figcaption>Through Mira’s lens · Himalayan goral</figcaption>
            </figure>
          )}
          <TrailMap book={book} />
          <div className="trail-guides">
            {guides.map((guide, i) => (
              <div key={guide.name}>
                <Sketch index={i + discoveries.length} />
                <span>
                  <RiChat3Line /> {guide.name}
                </span>
                <em>{relationship(book, i)}</em>
              </div>
            ))}
          </div>
          <div className="nature-list">
            {discoveries.map((d, i) => (
              <div className="field-entry" key={d.name}>
                <Sketch index={i} />
                <span>
                  <small>
                    {d.kind} {book.seen.includes(i) ? "· Seen" : ""}
                  </small>
                  <b>{d.name}</b>
                  {book.seen.includes(i) && <span>{d.fact}</span>}
                </span>
              </div>
            ))}
          </div>
          {book.favorite !== null && (
            <p>My favourite was the {discoveries[book.favorite].name.toLowerCase()}.</p>
          )}
        </>
      ) : view === "reset" ? (
        <RestartOptions game={game} state={state} />
      ) : (
        <>
          <small>Whisperveil Valley</small>
          <h2>Take a breather</h2>
          <p>
            Tap the meadow to walk, or use WASD or the arrows. Choose a gold marker for a sighting or a teal
            speech bubble to talk to a guide. The camera follows automatically.
          </p>
          <p>
            Check the field guide (J) for a map. Press E near your current objective. Walk around obstacles.
            Your page saves in this browser.
          </p>
          <button className="go" onClick={game.walk}>
            Resume walk
          </button>
          <button onClick={() => game.panel("book")}>Field guide</button>
          <button onClick={() => game.panel("welcome")}>How to play</button>
          <button onClick={() => game.panel("story")}>Read story</button>
          <button onClick={() => game.panel("reset")}>Restart nature walk</button>
          <Link to="/">Return to Prakriti</Link>
        </>
      )}
    </dialog>
  );
}

function TripToolbar({ game, state: { book, view }, fullscreen }: Props & { fullscreen: React.ReactNode }) {
  const found = kindsSeen(book);
  return (
    <div className="walk-toolbar">
      <div className="nature-title">
        <small>
          <RiLandscapeLine />
          Whisperveil Valley
        </small>
        <div>
          {kinds.map((kind, i) => {
            const Icon = [RiQuillPenLine, RiLeafLine, RiBearSmileLine][i];
            return (
              <span key={kind} className={found.has(kind) ? "seen" : ""}>
                <Icon />
                {kind}
                {found.has(kind) && <RiCheckLine />}
              </span>
            );
          })}
        </div>
      </div>
      <nav className="nature-tools">
        <button aria-label="Field guide" onClick={() => game.panel("book")}>
          <RiBookOpenLine />
          <span>Field guide</span>
        </button>
        <SoundButton game={game} muted={book.muted} />
        {view === "walk" && <RestartButton game={game} />}
        <button aria-label="Pause" onClick={() => game.panel("pause")}>
          <RiPauseLine />
        </button>
        {fullscreen}
      </nav>
    </div>
  );
}

function TripHUD({ game, state }: Props) {
  const { book, near, view, status, error } = state;
  const goal = objective(book);
  const modal = view === "book" || view === "pause" || view === "reset";
  const available = canVisit(book, near);
  return (
    <>
      {view === "walk" && (
        <div className="nature-hint" role="status">
          {status ? (
            <span>{status}</span>
          ) : available ? (
            <button className="go" onClick={() => game.go(near)}>
              E · {stopNames[near]} <RiArrowRightLine />
            </button>
          ) : goal ? (
            <button className="next-chapter" onClick={() => game.panel("book")}>
              <Lantern />
              <span>
                <small>{goal.chapter}</small>
                {goal.title}
              </span>
              <RiBookOpenLine />
            </button>
          ) : (
            <button onClick={() => game.panel("book")}>
              <RiFootprintLine />
              Explore freely · Open guide
            </button>
          )}
        </div>
      )}
      {modal && <TripPanel key={view} game={game} state={state} />}
      {error && (
        <button className="nature-error" onClick={game.retry}>
          Couldn’t save · Retry
        </button>
      )}
    </>
  );
}

export function FieldTrip({ user }: { user: string }) {
  const { frame, expanded, button } = useGameFullscreen();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [props, set] = useState<Props>();
  const [failed, fail] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let game: Trip | undefined;
    let cancelled = false;
    let id = 0;
    async function prepare() {
      try {
        const images = await loadFieldArt();
        if (cancelled) return;
        const update = () => {
          if (game && !cancelled) set({ game, state: game.snapshot() });
        };
        game = startTrip(canvas.current!, user, update, images);
        // The first WebGL frame is queued by startTrip. Keep the cover up until it paints.
        id = requestAnimationFrame(update);
      } catch (e) {
        if (cancelled) return;
        console.error(e);
        fail(true);
      }
    }
    void prepare();
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
      game?.dispose();
    };
  }, [user, attempt]);
  const state = props?.state;
  const starting = state?.view === "welcome" || state?.resettingFromTitle;
  const direction = state?.view === "walk" ? compassGoal(state.book) : null;
  return (
    <div
      ref={frame}
      className={expanded ? "nature game-expanded" : "nature"}
      data-view={starting ? "welcome" : state?.view}
    >
      {props && !starting && <TripToolbar {...props} fullscreen={button} />}
      <div className="walk-window">
        <canvas
          tabIndex={starting ? -1 : 0}
          aria-hidden={starting}
          aria-label="Whisperveil Valley"
          ref={canvas}
          onClick={(e) => props?.game.tap(e.nativeEvent.offsetX, e.nativeEvent.offsetY)}
        />
        {direction && (
          <div className="trail-compass">
            <span>{direction.title}</span>
            <b data-compass />
          </div>
        )}
        {stopNames.map((name, i) => (
          <div data-landmark key={name} hidden={state?.view !== "walk" || !canVisit(state.book, i)}>
            <button
              aria-label={"Visit " + name}
              className={
                i >= discoveries.length && i < fireStop
                  ? "guide-pin"
                  : state?.book.seen.includes(i)
                    ? "recorded"
                    : ""
              }
              onClick={() => props?.game.go(i)}
            >
              {i === boardStop || i === ridgeStop ? (
                <RiBookOpenLine />
              ) : i === fireStop ? (
                <RiFireLine />
              ) : i >= discoveries.length ? (
                <RiChat3Line />
              ) : state?.book.seen.includes(i) ? (
                <RiCheckLine />
              ) : (
                <RiQuestionLine aria-hidden />
              )}
            </button>
          </div>
        ))}
        <span data-resident hidden />
        <div data-reaction aria-live="polite">
          {state?.view === "walk" && state.status && (
            <span aria-hidden="true">
              <RiForbidLine color="#ae4024" />
            </span>
          )}
          {state && ["question", "answer", "goodnight"].includes(state.view) && (
            <span key={state.view}>
              {state.view === "goodnight" ? (
                <RiHeartFill aria-label="Goodnight" />
              ) : state.view === "answer" ? (
                <RiBookOpenLine aria-label="Field note" />
              ) : (
                <RiQuestionLine aria-label="Question" />
              )}
            </span>
          )}
        </div>
        {props && starting && <StartScreen {...props} fullscreen={button} />}
        {props && !starting && !["walk", "book", "reset", "pause"].includes(props.state.view) && (
          <DialogueWindow {...props} />
        )}
        {!props && (
          <GameLoading
            retry={
              failed
                ? () => {
                    fail(false);
                    retry((a) => a + 1);
                  }
                : undefined
            }
          />
        )}
      </div>
      {props && <TripHUD {...props} />}
    </div>
  );
}
