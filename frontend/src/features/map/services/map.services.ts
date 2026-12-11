import { request } from "../../../lib/api";

import type { Category } from "../../observe/types";
import type { MapData } from "../types";

export const getMapData = (
    params: {
        pack: string | undefined;
        category: Category | undefined
    }
) => request<MapData>({ url: "/api/map", params });