import { useEffect, useRef } from "react";
import { ArrowRight, Gamepad2, Play, X } from "lucide-react";
import { Link, useSearchParams } from "react-router";
import ghats from "../../ganga/ghats.webp";
import "./explore-play.css";

const games = [
  {
    name: "Echoes of the Mountains",
    href: "/echoes",
    image: "/valley.webp",
    description: "Walk with Asha and fill your field guide with birds, plants and mammals.",
  },
  {
    name: "Save the Ganga",
    href: "/save-the-ganga",
    image: ghats,
    description: "Steer your boat, clean up the river and bring wildlife back across eight missions.",
  },
];

export function ExplorePlay() {
  const [params, setParams] = useSearchParams();
  const open = params.get("games") === "open";
  const dialog = useRef<HTMLDialogElement>(null);
  function select(open: boolean) {
    const next = new URLSearchParams(params);
    if (open) next.set("games", "open");
    else next.delete("games");
    setParams(next, { replace: true, preventScrollReset: true });
  }
  useEffect(() => {
    const chooser = dialog.current;
    if (!chooser || !open) return;
    chooser.showModal();
    return () => chooser.close();
  }, [open]);

  return (
    <section className="play-section" aria-label="Games">
      <button
        className="play-launch"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => select(true)}
      >
        <span className="play-icon">
          <Gamepad2 aria-hidden="true" />
        </span>
        <span>Explore &amp; Play</span>
        <span className="play-prompt">
          Choose a game <ArrowRight size={19} />
        </span>
      </button>
      {open && (
        <dialog
          ref={dialog}
          aria-labelledby="game-title"
          className="play-chooser"
          onCancel={(e) => {
            e.preventDefault();
            select(false);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) select(false);
          }}
        >
          <div>
            <header>
              <h2 id="game-title">Choose a game</h2>
              <button aria-label="Close games" onClick={() => select(false)}>
                <X />
              </button>
            </header>
            <div className="play-choices">
              {games.map((game) => (
                <Link key={game.href} to={game.href}>
                  <img src={game.image} alt="" />
                  <div>
                    <h3>{game.name}</h3>
                    <p>{game.description}</p>
                    <span>
                      <Play size={15} fill="currentColor" /> Play
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </dialog>
      )}
    </section>
  );
}
