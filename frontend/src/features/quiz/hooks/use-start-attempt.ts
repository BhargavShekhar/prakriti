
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
            return startAttempt(packSlug, loc);
        },
        onSuccess: ({ attemptId }) => {
            qc.invalidateQueries({ queryKey: querykey.attempts.mine() });
            navigate(`/quiz/${attemptId}`);
        },
    });
}
