import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  RiArrowRightLine,
  RiBookOpenLine,
  RiCheckLine,
  RiFireLine,
  RiFootprintLine,
  RiVolumeUpLine,
  RiVolumeMuteLine,
  RiPauseLine,
  RiCloseLine,
  RiQuillPenLine,
  RiLeafLine,
  RiBearSmileLine,
  RiLandscapeLine,
  RiHeartFill,
  RiQuestionLine,
} from "@remixicon/react";
import { discoveries, kinds, kindsSeen } from "./outing";
import { FieldArt } from "../../components/field-art";
import { fireStop, startTrip, type Trip, type Visit } from "./trip";
import "./field.css";
import { useGameFullscreen } from "../use-game-fullscreen";

type Props = { game: Trip; state: Visit };
function Sketch({ index }: { index: number }) {
  return <FieldArt index={index} label={discoveries[index].name} />;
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
function Conversation({ game, state }: Props) {
  const { active, view, correct, book, ready } = state;
  const item = discoveries[active];
  const intro = view === "welcome",
    answered = view === "answer",
    sharing = view === "share",
    ending = view === "goodnight";
  const fav = book.favorite;
  const title = intro
    ? "A page for Prakriti"
    : sharing
      ? "Around the fire"
      : ending
        ? "Our field page"
        : item.name;
  const line = intro
    ? "Our class is making a field guide. Let’s find a bird, a plant and a mammal. Pick any glowing marker to start."
    : sharing
      ? ready
        ? "Which discovery would you tell the rest of the class about?"
        : "The fire’s warm! We can stay here a while. Check your guide for what’s left to spot."
      : ending && fav !== null
        ? "I’ll share the " +
          discoveries[fav].name.toLowerCase() +
          " with our class. " +
          discoveries[fav].response
        : answered
          ? (correct ? "" : "Let’s look again. ") + item.fact
          : item.ask;
  return (
    <section className="nature-talk" aria-live="polite" aria-label="Field conversation" key={view}>
      <div className="nature-line">
        <figure>
          {intro || sharing ? <Speaker /> : <Sketch index={ending && fav !== null ? fav : active} />}
          <figcaption>
            {intro || sharing ? <b>Meera</b> : null}
            {intro ? "Trail buddy" : sharing || ending ? "Evening at camp" : item.kind}
          </figcaption>
        </figure>
        <div>
          <h2>{title}</h2>
          <p>
            {intro || sharing ? line : (
              <>
                <b>{ending ? "Asha" : "Meera"}</b> “{line}”
              </>
            )}
          </p>
          {answered && (
            <p className="nature-quote">
              <b>Asha</b> “{item.response}”
            </p>
          )}
        </div>
      </div>
      <div className="nature-options">
        {intro && (
          <button className="go" onClick={game.walk}>
            Let’s explore <RiArrowRightLine />
          </button>
        )}
        {view === "question" && (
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
        )}
        {answered && (
          <>
            <button onClick={() => game.panel("book")}>
              <RiBookOpenLine />
              Field guide
            </button>
            {ready && fav === null ? (
              <button className="go" onClick={() => game.go(fireStop)}>
                Walk to camp <RiFireLine />
              </button>
            ) : (
              <button className="go" onClick={game.walk}>
                Keep exploring <RiArrowRightLine />
              </button>
            )}
          </>
        )}
        {sharing &&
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

function TripPanel({ game, state }: Props) {
  const { book, view } = state;
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="nature-panel"
      aria-label={view === "book" ? "Field guide" : "Outing menu"}
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        game.walk();
      }}
    >
      <button className="book-close" aria-label="Close" onClick={game.walk}>
        <RiCloseLine />
      </button>
      {view === "book" ? (
        <>
          <h2>Asha’s field guide</h2>
          <p>{book.seen.length} of 6 sightings</p>
          <p>
            Choose any entry to walk there. Find one bird, one plant and one mammal to share a favourite at
            camp.
          </p>
          <div className="nature-list">
            {discoveries.map((d, i) => (
              <button key={d.name} onClick={() => game.go(i)}>
                <Sketch index={i} />
                <span>
                  <small>
                    {d.kind} {book.seen.includes(i) ? "· Seen" : ""}
                  </small>
                  <b>{d.name}</b>
                  {book.seen.includes(i) && <span>{d.fact}</span>}
                </span>
                <RiFootprintLine />
              </button>
            ))}
          </div>
          {book.favorite !== null && (
            <p>My favourite was the {discoveries[book.favorite].name.toLowerCase()}.</p>
          )}
          <button className="go" onClick={() => game.go(fireStop)}>
            <RiFireLine /> Walk to camp
          </button>
        </>
      ) : view === "reset" ? (
        <>
          <h2>A fresh field page?</h2>
          <p>This clears your nature walk and field guide on this browser.</p>
          <button className="go" onClick={game.reset}>
            Start a fresh walk
          </button>
          <button onClick={() => game.panel("pause")}>Cancel</button>
        </>
      ) : (
        <>
          <small>Devgarh · Nature walk</small>
          <h2>Take a breather</h2>
          <p>
            Tap the meadow to walk, or use WASD or the arrows. Tap a marker to meet a species. The camera
            follows automatically.
          </p>
          <p>
            Use the field guide (J) to visit any discovery. Press E near one to chat. Your page saves in this
            browser.
          </p>
          <button className="go" onClick={game.walk}>
            Resume walk
          </button>
          <button onClick={() => game.panel("book")}>Field guide</button>
          <button onClick={() => game.panel("reset")}>Restart nature walk</button>
          <Link to="/">Return to Prakriti</Link>
        </>
      )}
    </dialog>
  );
}

function TripToolbar({ game, state: { book }, fullscreen }: Props & { fullscreen: React.ReactNode }) {
  const found = kindsSeen(book);
  return (
    <div className="walk-toolbar">
      <div className="nature-title">
        <small>
          <RiLandscapeLine />
          Devgarh · Nature walk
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
        <button aria-label={book.muted ? "Enable sound" : "Mute"} onClick={game.toggle}>
          {book.muted ? <RiVolumeMuteLine /> : <RiVolumeUpLine />}
        </button>
        <button aria-label="Pause" onClick={() => game.panel("pause")}>
          <RiPauseLine />
        </button>
        {fullscreen}
      </nav>
    </div>
  );
}

function TripHUD({ game, state }: Props) {
  const { book, target, near, view, status, ready, error } = state;
  const found = kindsSeen(book);
  const walking = view === "walk",
    modal = view === "book" || view === "pause" || view === "reset";
  const label = (i: number) => (i === fireStop ? "Campfire" : discoveries[i].name);
  return (
    <>
      {walking && (
        <div className="nature-hint" role="status">
          {target !== null ? (
            <button onClick={game.walk}>
              Walking to {label(target)} <RiCloseLine />
            </button>
          ) : status ? (
            <span>{status}</span>
          ) : ready && book.favorite === null ? (
            <button className="go" onClick={() => game.go(fireStop)}>
              <RiFireLine />
              Share at camp
            </button>
          ) : near >= 0 ? (
            <button onClick={() => game.go(near)}>
              {label(near)} <RiArrowRightLine />
            </button>
          ) : (
            <button onClick={() => game.panel("book")}>
              <RiFootprintLine />
              {book.favorite !== null
                ? "Explore freely · Open guide"
                : book.seen.length
                  ? "Find a " + kinds.find((k) => !found.has(k))?.toLowerCase() + " · Open guide"
                  : "Tap a marker or choose from the guide"}
            </button>
          )}
        </div>
      )}
      {modal ? (
        <TripPanel key={view} game={game} state={state} />
      ) : (
        !walking && <Conversation game={game} state={state} />
      )}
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
  useEffect(() => {
    let game: Trip | undefined;
    const id = requestAnimationFrame(() => {
      try {
        const update = () => {
          if (game) set({ game, state: game.snapshot() });
        };
        game = startTrip(canvas.current!, user, update);
        update();
      } catch (e) {
        console.error(e);
        fail(true);
      }
    });
    return () => {
      cancelAnimationFrame(id);
      game?.dispose();
    };
  }, [user]);
  const state = props?.state;
  return (
    <div ref={frame} className={expanded ? "nature game-expanded" : "nature"} data-view={state?.view}>
      {props && <TripToolbar {...props} fullscreen={button} />}
      <div className="walk-window">
        <canvas
          tabIndex={0}
          aria-label="Devgarh meadow"
          ref={canvas}
          onClick={(e) => props?.game.tap(e.nativeEvent.offsetX, e.nativeEvent.offsetY)}
        />
        {[...discoveries.map((item) => item.name), "Campfire"].map((name, i) => (
          <div data-landmark key={name} hidden={state?.view !== "walk"}>
            <button
              aria-label={"Visit " + name}
              className={state?.book.seen.includes(i) ? "recorded" : ""}
              onClick={() => props?.game.go(i)}
            >
              {i === fireStop ? (
                <RiFireLine />
              ) : state?.book.seen.includes(i) ? (
                <RiCheckLine />
              ) : (
                <RiQuestionLine aria-hidden />
              )}
            </button>
          </div>
        ))}
        <div data-reaction aria-live="polite">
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
        {!props && (
          <div className="walk-loading">
            <RiLandscapeLine size={44} />
            {failed ? (
              <>
                <p>Unable to open the meadow. This walk needs WebGL 2.</p>
                <Link to="/">Home</Link>
              </>
            ) : (
              "Opening the meadow…"
            )}
          </div>
        )}
      </div>
      {props && <TripHUD {...props} />}
    </div>
  );
}
