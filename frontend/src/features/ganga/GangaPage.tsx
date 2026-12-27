import { request } from "../../lib/api";
import type { Sync } from "./campaign";
import { Game } from "./Game";

const sync: Sync = data => request({
  url: "/api/ganga",
  method: data ? "POST" : "GET",
  timeout: 15000,
  data,
});

export default function GangaPage() {
  return <Game sync={sync} />;
}
