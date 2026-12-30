import { RiFullscreenExitLine, RiFullscreenLine } from "@remixicon/react";
import { useEffect, useRef, useState } from "react";
import "./game-fullscreen.css";

// Expand the whole game, keeping the controls and dialogs with its playfield.
export function useGameFullscreen() {
  const frame = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const changed = () => setExpanded(document.fullscreenElement === frame.current);
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || frame.current?.querySelector("dialog[open], [data-conversation]")) return;
      event.stopPropagation();
      if (!document.fullscreenElement) setExpanded(false);
    }
    document.addEventListener("fullscreenchange", changed);
    window.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("fullscreenchange", changed);
      window.removeEventListener("keydown", escape, true);
    };
  }, [expanded]);

  function toggle() {
    const game = frame.current;
    if (!game) return;
    if (expanded) {
      if (document.fullscreenElement === game) void document.exitFullscreen().catch(() => setExpanded(false));
      else setExpanded(false);
    } else {
      // The fixed layout also works on phones and in frames without the Fullscreen API.
      setExpanded(true);
      if (document.fullscreenEnabled) void game.requestFullscreen().catch(() => {});
    }
  }
  const Icon = expanded ? RiFullscreenExitLine : RiFullscreenLine;
  const button = (
    <button type="button" className="game-fullscreen" onClick={toggle}>
      <Icon size={20} aria-hidden />
      {expanded ? "Exit fullscreen" : "Fullscreen"}
    </button>
  );
  return { frame, expanded, button };
}
