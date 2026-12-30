import { useEffect, useRef } from "react";
import { RiPlayFill, RiCloseLine } from "@remixicon/react";
import { Link, useSearchParams } from "react-router";
import ghats from "../../ganga/ghats.webp";
import "./explore-play.css";

const games = [
  {
    name: "Echoes of the Mountains",
    href: "/echoes",
    image: "/valley.webp",
    description: "Explore Whisperveil Valley with Asha, meet three trail guides and discover 12 species.",
  },
  {
    name: "Save the Ganga",
    href: "/save-the-ganga",
    image: ghats,
    description: "Steer your boat, clean up the river and bring wildlife back across eight missions.",
  },
];

function Games() {
  return (
    <div className="play-choices">
      {games.map((game) => (
        <Link key={game.href} to={game.href}>
          <div className="scene">
            <img src={game.image} alt="" />
            <span>
              <RiPlayFill size={22} aria-hidden />
            </span>
          </div>
          <div>
            <h3>{game.name}</h3>
            <p>{game.description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

export function ExplorePlay() {
  const [params, setParams] = useSearchParams();
  const open = params.get("games") === "open";
  const dialog = useRef<HTMLDialogElement>(null);
  function closeChooser() {
    const next = new URLSearchParams(params);
    next.delete("games");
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
      <header className="section-heading">
        <h2>Explore &amp; Play</h2>
      </header>
      <Games />
      {open && (
        <dialog
          ref={dialog}
          aria-labelledby="game-title"
          className="play-chooser"
          onCancel={(e) => {
            e.preventDefault();
            closeChooser();
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeChooser();
          }}
        >
          <div>
            <header>
              <h2 id="game-title">Choose a game</h2>
              <button aria-label="Close games" onClick={() => closeChooser()}>
                <RiCloseLine />
              </button>
            </header>
            <Games />
          </div>
        </dialog>
      )}
    </section>
  );
}
