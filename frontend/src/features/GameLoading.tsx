import "./game-loading.css";

type Props = { river?: boolean; retry?: () => void };

export function GameLoading({ river = false, retry }: Props) {
  return (
    <div className={river ? "game-loading river-loading" : "game-loading valley-loading"} role="status">
      <div className="loading-lights" aria-hidden="true">
        {Array.from({ length: 18 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 97) + "%",
              top: (river ? 62 + ((i * 17) % 37) : ((i * 17) % 90) + 5) + "%",
              animationDelay: -0.71 * i + "s",
            }}
          />
        ))}
      </div>
      <div className="loading-kicker">{river ? "River expedition" : "Echoes of the Mountains"}</div>
      <strong>{river ? "Save the Ganga" : "Whisperveil Valley"}</strong>
      {retry ? (
        <>
          <p>
            {river
              ? "We couldn’t load the river. Check your connection."
              : "We couldn’t open the valley. Check your connection and WebGL support."}
          </p>
          <button onClick={retry}>Try again</button>
        </>
      ) : (
        <>
          <div className="loading-trail" aria-hidden="true" />
          <p>{river ? "Getting the boat ready…" : "Following the fireflies…"}</p>
        </>
      )}
    </div>
  );
}
