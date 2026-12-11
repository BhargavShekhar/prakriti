import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { querykey } from "../../../lib/query-key";
import type { Category } from "../../observe/types";
import { getMapData } from "../services/map.services";

export const useMapData = (
    pack: string | undefined,
    category: Category | undefined
) => useQuery({
    queryKey: querykey.map.data(pack, category),
    queryFn: () => getMapData({ pack, category }),
    placeholderData: keepPreviousData, // no flicker when switching filters
});