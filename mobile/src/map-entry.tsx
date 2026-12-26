import { createRoot } from "react-dom/client";
import LeafletMap from "./LeafletMap";
import type { Cell } from "./api";

const cells: Cell[] = JSON.parse(document.getElementById("cells")!.textContent!);
createRoot(document.getElementById("root")!).render(<LeafletMap cells={cells} embedded />);
