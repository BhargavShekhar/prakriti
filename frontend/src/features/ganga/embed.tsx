// Metro embeds this entry and its assets locally. Only the app talks to the API.
import { createRoot } from "react-dom/client";
import { Game } from "./Game";
import type { Sync } from "./campaign";

declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void };
  }
}

let sequence = 0;
const sync: Sync = save => new Promise((resolve, reject) => {
  const id = ++sequence;
  function receive(event: MessageEvent) {
    if (event.source !== window.parent || event.data?.id !== id) return;
    window.removeEventListener("message", receive);
    clearTimeout(timeout);
    if (event.data.result) resolve(event.data.result);
    else reject(new Error("Save unavailable"));
  }
  const timeout = setTimeout(() => {
    window.removeEventListener("message", receive);
    reject(new Error("No response"));
  }, 25000);
  window.addEventListener("message", receive);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ id, save }));
  else window.parent.postMessage({ id, save }, "*");
});

createRoot(document.getElementById("root")!).render(<Game sync={sync} />);
