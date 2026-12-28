
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { querykey } from "../../../lib/query-key";
import { startAttempt } from "../services/quiz.services";
import { getPreciseLocation } from "../../../lib/geo";

export function useStartAttempt() {
    const qc = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: async ({packSlug, shareLocation}: {packSlug: string; shareLocation: boolean}) => {
            const loc = shareLocation ? await getPreciseLocation(6000) : null;
            const { attemptId } = await startAttempt(packSlug, loc);
            return { attemptId, locationIncluded: loc !== null };
        },
        onSuccess: ({ attemptId, locationIncluded }, { shareLocation }) => {
            qc.invalidateQueries({ queryKey: querykey.attempts.mine() });
            // Only the outcome travels with the page, never GPS values.
            navigate(`/quiz/${attemptId}`, {
                state: { locationStatus: locationIncluded ? "sent" : shareLocation ? "unavailable" : "off" },
            });
        },
    });
}
