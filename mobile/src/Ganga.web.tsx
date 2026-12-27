import { useEffect, useRef } from "react";
import { handleGameRequest, html } from "./ganga-document";

export function Ganga() {
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    async function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || !Number.isInteger(event.data?.id)) return;
      const reply = await handleGameRequest(event.data);
      frame.current?.contentWindow?.postMessage(reply, "*");
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  return <iframe ref={frame} title="Save the Ganga" allow="autoplay" sandbox="allow-scripts" srcDoc={html}
    style={{ border: 0, flex: 1, width: "100%" }} />;
}
